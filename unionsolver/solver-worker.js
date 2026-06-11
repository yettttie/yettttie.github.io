const PIECE_IDS = [
  "lv200_warrior",
  "lv200_bowman",
  "lv200_thief",
  "lv200_magician",
  "lv200_pirate",
  "lv250_warrior",
  "lv250_bowman",
  "lv250_thief",
  "lv250_magician",
  "lv250_pirate",
  "lv250_xenon",
];

const ASSET_VERSION = "20260611-candidate-switch-status";

let cancelled = false;
let wasmExportsPromise = null;

self.addEventListener("message", (event) => {
  const data = event.data;

  if (data.type === "stop") {
    cancelled = true;
    return;
  }

  if (data.type === "start") {
    cancelled = false;
    solveRequest(data);
  }
});

async function solveRequest(data) {
  const startTime = Date.now();
  const wasmExports = await getWasmExports();

  if (!wasmExports || typeof wasmExports.solve_full !== "function") {
    finish({
      status: "unsolved",
      message: "탐색 엔진을 불러오지 못했습니다.",
      placements: [],
      startTime,
      iterations: 0,
      engineLabel: "WASM",
    });
    return;
  }

  try {
    const result = data.liveSolve
      && typeof wasmExports.start_full_live_solve === "function"
      && typeof wasmExports.resume_full_live_solve === "function"
      ? await solveWithWasmFullLive(wasmExports, data, startTime)
      : solveWithWasmFull(wasmExports, data, startTime);

    if (!result) {
      finish({
        status: "unsolved",
        message: "탐색 엔진 오류가 발생했습니다.",
        placements: [],
        startTime,
        iterations: 0,
        engineLabel: "WASM",
      });
      return;
    }

    if (cancelled) {
      finish({
        status: "cancelled",
        message: "중지됨",
        placements: result.placements,
        startTime,
        iterations: result.iterations,
        engineLabel: "WASM",
      });
      return;
    }

    finish({
      ...result,
      message: result.message || (result.status === "ok" ? "배치를 찾았습니다." : undefined),
      engineLabel: "WASM",
    });
  } catch (_error) {
    wasmExportsPromise = null;
    finish({
      status: "unsolved",
      message: "탐색 엔진 오류가 발생했습니다.",
      placements: [],
      startTime,
      iterations: 0,
      engineLabel: "WASM",
    });
  }
}

function solveWithWasmFull(wasmExports, data, startTime) {
  postProgress({
    statusMessage: "탐색합니다.",
    startTime,
    iterations: 0,
  });

  const encoded = encodeWasmRequest(data);
  const inputPtr = wasmExports.alloc(encoded.length);
  new Uint8Array(wasmExports.memory.buffer, inputPtr, encoded.length).set(encoded);

  const outputPtr = wasmExports.solve_full(inputPtr, encoded.length);
  const result = readWasmResult(wasmExports, outputPtr, startTime);

  wasmExports.free_buffer(inputPtr, encoded.length);
  return result;
}

async function solveWithWasmFullLive(wasmExports, data, startTime) {
  const batchSize = getFullLiveBatchSize(data.solverMode);

  postProgress({
    statusMessage: data.useCornerPackages ? "모서리 후보를 준비합니다." : "실시간으로 탐색하고 있습니다.",
    startTime,
    iterations: 0,
    placements: [],
  });

  const encoded = encodeWasmRequest(data);
  const inputPtr = wasmExports.alloc(encoded.length);
  new Uint8Array(wasmExports.memory.buffer, inputPtr, encoded.length).set(encoded);

  let outputPtr = wasmExports.start_full_live_solve(inputPtr, encoded.length, batchSize);
  wasmExports.free_buffer(inputPtr, encoded.length);
  let result = readWasmResult(wasmExports, outputPtr, startTime);
  let previousProgress = null;

  while (result?.status === "progress") {
    postProgress({
      statusMessage: getFullLiveProgressMessage(data, result, previousProgress),
      startTime,
      iterations: result.iterations,
      placements: result.placements,
    });

    if (cancelled) {
      if (typeof wasmExports.clear_full_live_session === "function") {
        wasmExports.clear_full_live_session();
      }
      return {
        status: "cancelled",
        message: "중지됨",
        placements: result.placements,
        startTime,
        iterations: result.iterations,
      };
    }

    previousProgress = result;
    await new Promise((resolve) => setTimeout(resolve, 0));
    if (data.useCornerPackages && result.iterations > 0) {
      postProgress({
        statusMessage: "후보 전환/검증 중입니다.",
        startTime,
        iterations: result.iterations,
        placements: result.placements,
      });
    }
    outputPtr = wasmExports.resume_full_live_solve(batchSize);
    result = readWasmResult(wasmExports, outputPtr, startTime);
  }

  return result;
}

function getFullLiveProgressMessage(data, result, previousProgress) {
  if (!result.placements.length) {
    return data.useCornerPackages ? "모서리 후보를 준비합니다." : "실시간으로 탐색하고 있습니다.";
  }

  if (isCandidateSwitchProgress(data, result, previousProgress)) {
    return "후보 전환 중입니다.";
  }

  return "실시간으로 탐색하고 있습니다.";
}

function isCandidateSwitchProgress(data, result, previousProgress) {
  if (!data.useCornerPackages || !previousProgress) {
    return false;
  }

  if (result.iterations !== previousProgress.iterations) {
    return false;
  }

  return getPlacementSignature(result.placements)
    !== getPlacementSignature(previousProgress.placements);
}

function getPlacementSignature(placements = []) {
  return placements
    .map((placement) => `${placement.pieceId}:${placement.cells.join(",")}`)
    .join("|");
}

function readWasmResult(wasmExports, outputPtr, startTime) {
  const resultLength = wasmExports.last_result_len();
  const outputBytes = new Uint8Array(wasmExports.memory.buffer, outputPtr, resultLength).slice();
  wasmExports.free_buffer(outputPtr, resultLength);
  return decodeWasmResult(outputBytes, startTime);
}

function getFullLiveBatchSize(mode) {
  if (mode === "exact_cover" || mode === "branch_and_bound") {
    return 20000;
  }

  return 30000;
}

async function getWasmExports() {
  if (wasmExportsPromise) {
    return wasmExportsPromise;
  }

  wasmExportsPromise = (async () => {
    if (typeof WebAssembly === "undefined" || typeof fetch !== "function") {
      return null;
    }

    const response = await fetch(`./solver-core.wasm?v=${ASSET_VERSION}`);
    if (!response.ok) {
      return null;
    }

    const bytes = await response.arrayBuffer();
    const { instance } = await WebAssembly.instantiate(bytes, {
      env: {
        now_ms: () => Date.now(),
      },
    });
    return instance.exports;
  })().catch(() => null);

  return wasmExportsPromise;
}

function encodeWasmRequest(data) {
  const target = Array.isArray(data.target) ? data.target : [];
  const pieceCounts = PIECE_IDS.map((pieceId) => (
    Math.max(0, Math.floor(Number(data.pieceCounts?.[pieceId] || 0)))
  ));
  const flags = (data.requireCenterControl ? 1 : 0)
    | (data.useCornerPackages ? 2 : 0)
    | (data.useExperimentalCornerScoring ? 4 : 0);
  const ints = new Int32Array(6 + pieceCounts.length + target.length);

  ints[0] = getSolverModeCode(data.solverMode);
  ints[1] = Math.max(0, Math.floor(Number(data.width || 0)));
  ints[2] = Math.max(0, Math.floor(Number(data.height || 0)));
  ints[3] = Math.max(1, Math.floor(Number(data.timeoutMs || 0)));
  ints[4] = flags;
  ints[5] = target.length;

  pieceCounts.forEach((count, index) => {
    ints[6 + index] = count;
  });

  target.forEach((cell, index) => {
    ints[6 + pieceCounts.length + index] = Math.max(0, Math.floor(Number(cell || 0)));
  });

  return new Uint8Array(ints.buffer.slice(0));
}

function getSolverModeCode(mode) {
  if (mode === "branch_and_bound") {
    return 1;
  }
  if (mode === "heuristic_fast") {
    return 2;
  }
  if (mode === "heuristic_pruned") {
    return 3;
  }
  if (mode === "heuristic_late_prune") {
    return 4;
  }
  return 0;
}

function decodeWasmResult(bytes, startTime) {
  if (!(bytes instanceof Uint8Array) || bytes.length < 12 || bytes.length % 4 !== 0) {
    return null;
  }

  const ints = new Int32Array(bytes.buffer, bytes.byteOffset, bytes.byteLength / 4);
  const statusCode = ints[0];
  const iterations = Math.max(0, ints[1] || 0);
  const placementCount = Math.max(0, ints[2] || 0);
  const placements = [];
  let cursor = 3;

  for (let index = 0; index < placementCount; index += 1) {
    const pieceIndex = ints[cursor];
    const cellCount = ints[cursor + 1];
    cursor += 2;

    const pieceId = PIECE_IDS[pieceIndex];
    if (!pieceId || cellCount <= 0 || cursor + cellCount > ints.length) {
      return null;
    }

    const cells = [];
    for (let cellIndex = 0; cellIndex < cellCount; cellIndex += 1) {
      cells.push(ints[cursor + cellIndex]);
    }
    cursor += cellCount;

    placements.push({ pieceId, cells });
  }

  if (statusCode === 1) {
    return {
      status: "ok",
      placements,
      startTime,
      iterations,
    };
  }

  if (statusCode === 2) {
    return {
      status: "timeout",
      message: "타임아웃",
      placements,
      startTime,
      iterations,
    };
  }

  if (statusCode === 3) {
    return {
      status: "progress",
      placements,
      startTime,
      iterations,
    };
  }

  if (statusCode === 4) {
    return {
      status: "unsolved",
      message: "탐색 요청 형식이 올바르지 않습니다.",
      placements: [],
      startTime,
      iterations,
    };
  }

  return {
    status: "unsolved",
    message: "현재 설정으로는 배치를 찾지 못했습니다.",
    placements,
    startTime,
    iterations,
  };
}

function postProgress({ statusMessage, startTime, iterations, placements }) {
  self.postMessage({
    type: "progress",
    statusMessage,
    elapsedMs: Date.now() - startTime,
    iterations,
    placements,
  });
}

function finish({
  status,
  message,
  placements = [],
  startTime,
  iterations,
  engineLabel,
}) {
  self.postMessage({
    type: "done",
    status,
    message,
    placements,
    elapsedMs: Date.now() - startTime,
    iterations,
    engineLabel,
  });
}
