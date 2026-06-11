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

const PIECE_SHAPES = {
  lv200_warrior: [[2, 1], [1, 1]],
  lv200_bowman: [[1, 2, 1, 1]],
  lv200_thief: [[1, 0, 0], [1, 2, 1]],
  lv200_magician: [[0, 1, 0], [1, 2, 1]],
  lv200_pirate: [[1, 2, 0], [0, 1, 1]],
  lv250_warrior: [[1, 1, 2], [0, 1, 1]],
  lv250_bowman: [[1, 1, 2, 1, 1]],
  lv250_thief: [[0, 0, 1], [1, 2, 1], [0, 0, 1]],
  lv250_magician: [[0, 1, 0], [1, 2, 1], [0, 1, 0]],
  lv250_pirate: [[1, 2, 0, 0], [0, 1, 1, 1]],
  lv250_xenon: [[1, 1, 0], [0, 2, 0], [0, 1, 1]],
};

const ASSET_VERSION = "20260612-optimal-cell-layout-v34";
const OPTIMAL_CELL_LAYOUT_FLEXIBLE_REGION_START = 0;
const OPTIMAL_CELL_LAYOUT_MAX_VARIANTS = 10;
const OPTIMAL_CELL_LAYOUT_ATTEMPT_BUDGETS_MS = [90_000, 15_000, 10_000, 5_000, 5_000, 5_000];
const OPTIMAL_CELL_LAYOUT_REPLACE_MARGIN_SCORE = 5_000;
const OPTIMAL_CELL_LAYOUT_TRANSITION_SCORE = 220;
const OPTIMAL_CELL_LAYOUT_LONG_HOLE_RUN_PENALTY = 3_200;
const OPTIMAL_CELL_LAYOUT_ALTERNATING_4_SCORE = 7_000;
const OPTIMAL_CELL_LAYOUT_ALTERNATING_5_SCORE = 10_000;
const OPTIMAL_CELL_LAYOUT_GROUPED_4_PENALTY = 5_200;
const OPTIMAL_CELL_LAYOUT_GROUPED_5_PENALTY = 7_500;
const OPTIMAL_CELL_LAYOUT_CHANGED_CELL_PENALTY = 300;
const OPTIMAL_CELL_LAYOUT_SPARSE_ISOLATED_SCORE = 900;
const OPTIMAL_CELL_LAYOUT_SPARSE_SELECTED_PAIR_PENALTY = 4_800;
const OPTIMAL_CELL_LAYOUT_SPARSE_SELECTED_RUN_PENALTY = 7_200;
const OPTIMAL_CELL_LAYOUT_SPARSE_ALTERNATING_4_SCORE = 8_500;
const OPTIMAL_CELL_LAYOUT_SPARSE_ALTERNATING_5_SCORE = 12_500;
const OPTIMAL_CELL_LAYOUT_EDGE_REPAIR_BONUS = 220_000;
const OPTIMAL_CELL_LAYOUT_CORNER_REGION_REBALANCE_BONUS = 760_000;
const OPTIMAL_CELL_LAYOUT_OUTER_CORNER_REGION_REBALANCE_BONUS = 520_000;
const OPTIMAL_CELL_LAYOUT_COMBINED_PREFERRED_BONUS = 1_200_000;
const OPTIMAL_CELL_LAYOUT_INTERNAL_REPAIR_BONUS = 60_000;
const OPTIMAL_CELL_LAYOUT_CENTER_PRIORITY_BONUS = 320_000;
const OPTIMAL_CELL_LAYOUT_CENTER_SCORE = 45_000;
const OPTIMAL_CELL_LAYOUT_INTERNAL_REPAIR_MAX_SWAPS = 4;
const OPTIMAL_CELL_LAYOUT_INTERNAL_REPAIR_CANDIDATES_PER_GROUP = 4;
const OPTIMAL_CELL_LAYOUT_CORNER_REGION_PRIORITY_PAIRS = [
  { preferred: 5, fallback: 4 },
  { preferred: 13, fallback: 12 },
];
const OPTIMAL_CELL_LAYOUT_STRATEGIES = [
  "hole-east",
  "hole-south",
  "hole-west",
  "hole-north",
  "hole-northeast",
  "hole-southeast",
  "hole-southwest",
  "hole-northwest",
  "checker-even",
  "checker-odd",
  "edge-checker-even",
  "edge-checker-odd",
  "center-compact",
  "center-hollow",
];

const pieceTransformCache = new Map();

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
    const result = data.useOptimalCellLayout
      ? await solveWithOptimizedCellLayout(wasmExports, data, startTime)
      : await solveWithWasm(wasmExports, data, startTime);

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

function solveWithWasm(wasmExports, data, startTime, iterationOffset = 0) {
  return data.liveSolve
    && typeof wasmExports.start_full_live_solve === "function"
    && typeof wasmExports.resume_full_live_solve === "function"
    ? solveWithWasmFullLive(wasmExports, data, startTime, iterationOffset)
    : solveWithWasmFull(wasmExports, data, startTime, iterationOffset);
}

function solveWithWasmFull(wasmExports, data, startTime, iterationOffset = 0) {
  postProgress({
    statusMessage: "탐색합니다.",
    startTime,
    iterations: iterationOffset,
  });

  const encoded = encodeWasmRequest(data);
  const inputPtr = wasmExports.alloc(encoded.length);
  new Uint8Array(wasmExports.memory.buffer, inputPtr, encoded.length).set(encoded);

  const outputPtr = wasmExports.solve_full(inputPtr, encoded.length);
  const result = withIterationOffset(readWasmResult(wasmExports, outputPtr, startTime), iterationOffset);

  wasmExports.free_buffer(inputPtr, encoded.length);
  return result;
}

async function solveWithWasmFullLive(wasmExports, data, startTime, iterationOffset = 0) {
  const batchSize = getFullLiveBatchSize(data.solverMode);

  postProgress({
    statusMessage: data.useCornerPackages ? "모서리 후보를 준비합니다." : "실시간으로 탐색하고 있습니다.",
    startTime,
    iterations: iterationOffset,
    placements: [],
  });

  const encoded = encodeWasmRequest(data);
  const inputPtr = wasmExports.alloc(encoded.length);
  new Uint8Array(wasmExports.memory.buffer, inputPtr, encoded.length).set(encoded);

  let outputPtr = wasmExports.start_full_live_solve(inputPtr, encoded.length, batchSize);
  wasmExports.free_buffer(inputPtr, encoded.length);
  let result = readWasmResult(wasmExports, outputPtr, startTime);

  while (result?.status === "progress") {
    postProgress({
      statusMessage: getFullLiveProgressMessage(data, result),
      startTime,
      iterations: result.iterations + iterationOffset,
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
        iterations: result.iterations + iterationOffset,
      };
    }

    await new Promise((resolve) => setTimeout(resolve, 0));
    outputPtr = wasmExports.resume_full_live_solve(batchSize);
    result = readWasmResult(wasmExports, outputPtr, startTime);
  }

  return withIterationOffset(result, iterationOffset);
}

async function solveWithOptimizedCellLayout(wasmExports, data, startTime) {
  const variants = createOptimalCellLayoutVariants(data);
  if (variants.length <= 1 && variants[0]?.isOriginal) {
    return solveWithWasm(wasmExports, data, startTime);
  }

  const optimizedVariantCount = variants.filter((variant) => !variant.isOriginal).length;
  const forceSingleAttempt = variants.length === 1 && variants[0]?.forceSingleAttempt;
  let optimizedAttemptIndex = 0;
  let iterationOffset = 0;
  let lastResult = null;
  postProgress({
    statusMessage: forceSingleAttempt
      ? "최적 셀배치를 고정해 탐색합니다."
      : `최적 셀배치 후보 ${variants.length}개를 준비했습니다.`,
    startTime,
    iterations: iterationOffset,
    placements: [],
  });

  for (let index = 0; index < variants.length; index += 1) {
    if (cancelled) {
      return {
        status: "cancelled",
        message: "중지됨",
        placements: lastResult?.placements || [],
        startTime,
        iterations: iterationOffset,
      };
    }

    const remainingMs = Math.max(0, Math.floor(Number(data.timeoutMs || 0)) - (Date.now() - startTime));
    if (remainingMs <= 0) {
      break;
    }

    const variant = variants[index];
    const variantAttemptIndex = optimizedAttemptIndex;
    if (!variant.isOriginal) {
      optimizedAttemptIndex += 1;
    }
    const attemptTimeoutMs = getOptimalCellLayoutAttemptBudgetMs(
      variantAttemptIndex,
      remainingMs,
      variant.isOriginal,
    );
    postProgress({
      statusMessage: variant.isOriginal
        ? "원래 셀배치를 확인합니다."
        : forceSingleAttempt
          ? "최적 셀배치 고정 탐색 중"
          : `최적 셀배치 후보 ${variantAttemptIndex + 1}/${optimizedVariantCount} 탐색 중`,
      startTime,
      iterations: iterationOffset,
      placements: [],
    });

    const result = await solveWithWasm(
      wasmExports,
      {
        ...data,
        target: variant.target,
        timeoutMs: attemptTimeoutMs,
      },
      startTime,
      iterationOffset,
    );
    lastResult = result;
    iterationOffset = Math.max(iterationOffset, Math.max(0, Math.floor(Number(result?.iterations || 0))));

    if (result?.status === "ok") {
      return {
        ...result,
        message: variant.isOriginal ? result.message : "최적 셀배치로 배치를 찾았습니다.",
        optimizedTarget: variant.isOriginal ? undefined : variant.target,
      };
    }

    if (result?.status === "cancelled") {
      return result;
    }
  }

  const elapsedMs = Date.now() - startTime;
  if (elapsedMs >= Math.max(1, Math.floor(Number(data.timeoutMs || 0)))) {
    return {
      status: "timeout",
      message: "타임아웃",
      placements: lastResult?.placements || [],
      startTime,
      iterations: iterationOffset,
    };
  }

  return lastResult || {
    status: "unsolved",
    message: "현재 설정으로는 배치를 찾지 못했습니다.",
    placements: [],
    startTime,
    iterations: iterationOffset,
  };
}

function withIterationOffset(result, iterationOffset) {
  if (!result || !iterationOffset) {
    return result;
  }

  return {
    ...result,
    iterations: Math.max(0, Math.floor(Number(result.iterations || 0))) + iterationOffset,
  };
}

function getOptimalCellLayoutAttemptBudgetMs(index, remainingMs, isOriginal) {
  if (isOriginal || index === 0) {
    return Math.max(1, remainingMs);
  }

  const budget = OPTIMAL_CELL_LAYOUT_ATTEMPT_BUDGETS_MS[
    Math.min(index, OPTIMAL_CELL_LAYOUT_ATTEMPT_BUDGETS_MS.length - 1)
  ];
  return Math.max(1, Math.min(remainingMs, budget));
}

function createOptimalCellLayoutVariants(data) {
  const width = Math.max(0, Math.floor(Number(data.width || 0)));
  const height = Math.max(0, Math.floor(Number(data.height || 0)));
  const totalCells = width * height;
  const originalTarget = normalizeTarget(data.target, totalCells);
  const originalSignature = getTargetSignature(originalTarget);
  const groups = buildOptimalCellLayoutRegionGroups(width, height);

  if (!width || !height || groups.length < 16) {
    return [{ target: originalTarget, isOriginal: true, score: 0 }];
  }

  const regionByCell = new Map();
  groups.forEach((group, groupIndex) => {
    group.forEach((cell) => {
      regionByCell.set(cell, groupIndex);
    });
  });

  const originalSet = new Set(originalTarget);
  const requiredCenterCells = getOptimalCellLayoutRequiredCenterCells(originalSet, width, height);
  const priorityCenterCells = new Set(getOptimalCellLayoutCenterCells(width, height));
  const fixedCells = originalTarget.filter((cell) => {
    const region = regionByCell.get(cell);
    return region === undefined || region < OPTIMAL_CELL_LAYOUT_FLEXIBLE_REGION_START;
  });
  const flexibleGroups = groups.slice(OPTIMAL_CELL_LAYOUT_FLEXIBLE_REGION_START);
  const selectedCounts = flexibleGroups.map((group) => (
    group.reduce((count, cell) => count + Number(originalSet.has(cell)), 0)
  ));
  const flexibleCount = selectedCounts.reduce((sum, count) => sum + count, 0);
  if (!flexibleCount) {
    return [{ target: originalTarget, isOriginal: true, score: 0 }];
  }

  const forcedPreferredTarget = buildOptimalCellLayoutForcedPreferredTarget(
    originalTarget,
    groups,
    data,
  );
  if (forcedPreferredTarget) {
    return [{
      target: forcedPreferredTarget,
      isOriginal: false,
      score: scoreTargetLayout(forcedPreferredTarget, data)
        - getOptimalCellLayoutChangePenalty(forcedPreferredTarget, originalTarget, data)
        + OPTIMAL_CELL_LAYOUT_CORNER_REGION_REBALANCE_BONUS
        + OPTIMAL_CELL_LAYOUT_OUTER_CORNER_REGION_REBALANCE_BONUS
        + OPTIMAL_CELL_LAYOUT_COMBINED_PREFERRED_BONUS,
      forceSingleAttempt: true,
    }];
  }

  const variantsBySignature = new Map();
  addOptimalCellLayoutEdgeRepairVariants(
    variantsBySignature,
    originalTarget,
    originalSignature,
    data,
  );
  addOptimalCellLayoutLineRepairVariants(
    variantsBySignature,
    originalTarget,
    originalSignature,
    data,
  );
  addOptimalCellLayoutCornerRegionPriorityVariants(
    variantsBySignature,
    originalTarget,
    originalSignature,
    data,
  );
  addOptimalCellLayoutInternalAttachmentVariants(
    variantsBySignature,
    originalTarget,
    originalSignature,
    data,
  );

  for (const strategy of OPTIMAL_CELL_LAYOUT_STRATEGIES) {
    const target = [...fixedCells];
    flexibleGroups.forEach((group, groupIndex) => {
      target.push(...selectOptimalCellsForGroup(
        group,
        selectedCounts[groupIndex],
        strategy,
        width,
        height,
        priorityCenterCells,
      ));
    });
    addOptimalCellLayoutVariant(
      variantsBySignature,
      target,
      originalTarget,
      originalSignature,
      data,
      false,
    );
  }

  const originalVariant = {
    target: originalTarget,
    isOriginal: true,
    score: scoreTargetLayout(originalTarget, data),
  };
  const optimizedVariants = [...variantsBySignature.values()]
    .sort((left, right) => right.score - left.score)
    .slice(0, OPTIMAL_CELL_LAYOUT_MAX_VARIANTS);

  if (!optimizedVariants.length) {
    return [originalVariant];
  }

  const clearlyBetterVariants = optimizedVariants.filter(
    (variant) => variant.score > originalVariant.score + OPTIMAL_CELL_LAYOUT_REPLACE_MARGIN_SCORE,
  );
  const fallbackVariants = optimizedVariants.filter(
    (variant) => variant.score <= originalVariant.score + OPTIMAL_CELL_LAYOUT_REPLACE_MARGIN_SCORE,
  );

  return [
    ...clearlyBetterVariants,
    originalVariant,
    ...fallbackVariants,
  ];
}

function normalizeTarget(target, totalCells) {
  return [...new Set(
    (Array.isArray(target) ? target : [])
      .map((value) => Math.floor(Number(value)))
      .filter((value) => value >= 0 && value < totalCells),
  )].sort((left, right) => left - right);
}

function addOptimalCellLayoutVariant(
  variantsBySignature,
  target,
  originalTarget,
  originalSignature,
  data,
  isOriginal,
  scoreBonus = 0,
  options = {},
) {
  const normalized = normalizeTarget(target, Math.max(0, Math.floor(Number(data.width || 0)))
    * Math.max(0, Math.floor(Number(data.height || 0))));
  const signature = getTargetSignature(normalized);
  if (!signature || signature === originalSignature || variantsBySignature.has(signature)) {
    return;
  }
  if (hasImpossibleOptimalCellLayoutComponents(normalized, data)) {
    return;
  }
  if (hasRemovedOptimalCellLayoutRequiredCenterCell(normalized, originalTarget, data)) {
    return;
  }
  if (!options.allowBorderSideCountChange
    && hasOptimalCellLayoutBorderSideCountChange(normalized, originalTarget, data)) {
    return;
  }
  if (!options.allowSmallComponents && hasInvalidSmallOptimalCellLayoutComponent(normalized, data)) {
    return;
  }

  variantsBySignature.set(signature, {
    target: normalized,
    isOriginal,
    score: scoreTargetLayout(normalized, data)
      - getOptimalCellLayoutChangePenalty(normalized, originalTarget, data)
      + scoreBonus,
  });
}

function addOptimalCellLayoutEdgeRepairVariants(
  variantsBySignature,
  originalTarget,
  originalSignature,
  data,
) {
  const width = Math.max(0, Math.floor(Number(data.width || 0)));
  const height = Math.max(0, Math.floor(Number(data.height || 0)));
  if (!width || !height) {
    return;
  }

  const groups = buildOptimalCellLayoutRegionGroups(width, height);
  const regionByCell = new Map();
  groups.forEach((group, groupIndex) => {
    group.forEach((cell) => {
      regionByCell.set(cell, groupIndex);
    });
  });

  const originalSet = new Set(originalTarget);
  const edgeLines = getOptimalCellLayoutEdgeLines(width, height);
  edgeLines.forEach((line) => {
    for (let start = 0; start <= line.length - 5; start += 1) {
      const window = line.slice(start, start + 5);
      const region = regionByCell.get(window[0]);
      if (region === undefined || !window.every((cell) => regionByCell.get(cell) === region)) {
        continue;
      }

      const states = window.map((cell) => Number(originalSet.has(cell)));
      const selectedCount = states.reduce((sum, value) => sum + value, 0);
      if (selectedCount !== 2 && selectedCount !== 3) {
        continue;
      }

      const desired = selectedCount === 2
        ? [0, 1, 0, 1, 0]
        : [1, 0, 1, 0, 1];
      if (states.every((value, index) => value === desired[index])) {
        continue;
      }
      if (!hasGroupedOptimalCellLayoutSelection(states)) {
        continue;
      }

      const targetSet = new Set(originalTarget);
      window.forEach((cell, index) => {
        if (desired[index]) {
          targetSet.add(cell);
        } else {
          targetSet.delete(cell);
        }
      });

      addOptimalCellLayoutVariant(
        variantsBySignature,
        [...targetSet],
        originalTarget,
        originalSignature,
        data,
        false,
        OPTIMAL_CELL_LAYOUT_EDGE_REPAIR_BONUS,
      );
    }
  });
}

function addOptimalCellLayoutLineRepairVariants(
  variantsBySignature,
  originalTarget,
  originalSignature,
  data,
) {
  const width = Math.max(0, Math.floor(Number(data.width || 0)));
  const height = Math.max(0, Math.floor(Number(data.height || 0)));
  if (!width || !height) {
    return;
  }

  const groups = buildOptimalCellLayoutRegionGroups(width, height);
  groups.forEach((group) => {
    const rows = new Map();
    const cols = new Map();
    group.forEach((cell) => {
      const x = cell % width;
      const y = Math.floor(cell / width);
      if (!rows.has(y)) {
        rows.set(y, []);
      }
      if (!cols.has(x)) {
        cols.set(x, []);
      }
      rows.get(y).push(cell);
      cols.get(x).push(cell);
    });

    [...rows.values()].forEach((line) => {
      addOptimalCellLayoutLineRepairVariantsForLine(
        variantsBySignature,
        originalTarget,
        originalSignature,
        data,
        line.sort((left, right) => left - right),
        1,
        width,
        height,
      );
    });

    [...cols.values()].forEach((line) => {
      addOptimalCellLayoutLineRepairVariantsForLine(
        variantsBySignature,
        originalTarget,
        originalSignature,
        data,
        line.sort((left, right) => left - right),
        width,
        width,
        height,
      );
    });
  });
}

function addOptimalCellLayoutLineRepairVariantsForLine(
  variantsBySignature,
  originalTarget,
  originalSignature,
  data,
  line,
  step,
  width,
  height,
) {
  if (line.length < 5) {
    return;
  }

  const originalSet = new Set(originalTarget);
  for (let start = 0; start <= line.length - 5; start += 1) {
    const window = line.slice(start, start + 5);
    if (!isContiguousOptimalCellLayoutWindow(window, step)) {
      continue;
    }
    if (!window.some((cell) => isOptimalCellLayoutBorderCell(cell, width, height))) {
      continue;
    }

    const states = window.map((cell) => Number(originalSet.has(cell)));
    const selectedCount = states.reduce((sum, value) => sum + value, 0);
    if (selectedCount !== 2 && selectedCount !== 3) {
      continue;
    }
    if (!hasGroupedOptimalCellLayoutSelection(states)) {
      continue;
    }

    const desired = selectedCount === 2
      ? [0, 1, 0, 1, 0]
      : [1, 0, 1, 0, 1];
    if (states.every((value, index) => value === desired[index])) {
      continue;
    }

    const targetSet = new Set(originalTarget);
    window.forEach((cell, index) => {
      if (desired[index]) {
        targetSet.add(cell);
      } else {
        targetSet.delete(cell);
      }
    });

    addOptimalCellLayoutVariant(
      variantsBySignature,
      [...targetSet],
      originalTarget,
      originalSignature,
      data,
      false,
      OPTIMAL_CELL_LAYOUT_EDGE_REPAIR_BONUS,
    );
  }
}

function buildOptimalCellLayoutForcedPreferredTarget(originalTarget, groups, data) {
  const width = Math.max(0, Math.floor(Number(data.width || 0)));
  const height = Math.max(0, Math.floor(Number(data.height || 0)));
  if (!width || !height || groups.length < 16) {
    return null;
  }

  let target = buildOptimalCellLayoutCornerRegionPriorityTarget(
    originalTarget,
    groups,
    OPTIMAL_CELL_LAYOUT_CORNER_REGION_PRIORITY_PAIRS,
    width,
    height,
  ) || originalTarget;

  target = applyOptimalCellLayoutPreferredLineRepairs(target, data);
  const normalized = normalizeTarget(target, width * height);
  if (getTargetSignature(normalized) === getTargetSignature(originalTarget)) {
    return null;
  }
  if (hasImpossibleOptimalCellLayoutComponents(normalized, data)) {
    return null;
  }

  return normalized;
}

function applyOptimalCellLayoutPreferredLineRepairs(target, data) {
  const width = Math.max(0, Math.floor(Number(data.width || 0)));
  const height = Math.max(0, Math.floor(Number(data.height || 0)));
  if (!width || !height) {
    return target;
  }

  const groups = buildOptimalCellLayoutRegionGroups(width, height);
  if (!groups.length) {
    return target;
  }

  const regionByCell = new Map();
  groups.forEach((group, groupIndex) => {
    group.forEach((cell) => {
      regionByCell.set(cell, groupIndex);
    });
  });

  const targetSet = new Set(target);
  const applyLine = (line, step, requireSharedRegion) => {
    if (line.length < 5) {
      return;
    }

    for (let start = 0; start <= line.length - 5; start += 1) {
      const window = line.slice(start, start + 5);
      if (step && !isContiguousOptimalCellLayoutWindow(window, step)) {
        continue;
      }
      if (!window.some((cell) => isOptimalCellLayoutBorderCell(cell, width, height))) {
        continue;
      }
      if (requireSharedRegion) {
        const region = regionByCell.get(window[0]);
        if (region === undefined || !window.every((cell) => regionByCell.get(cell) === region)) {
          continue;
        }
      }

      const states = window.map((cell) => Number(targetSet.has(cell)));
      const selectedCount = states.reduce((sum, value) => sum + value, 0);
      if (selectedCount !== 2 && selectedCount !== 3) {
        continue;
      }
      if (!hasGroupedOptimalCellLayoutSelection(states)) {
        continue;
      }

      const desired = selectedCount === 2
        ? [0, 1, 0, 1, 0]
        : [1, 0, 1, 0, 1];
      if (states.every((value, index) => value === desired[index])) {
        continue;
      }

      window.forEach((cell, index) => {
        if (desired[index]) {
          targetSet.add(cell);
        } else {
          targetSet.delete(cell);
        }
      });
    }
  };

  groups.forEach((group) => {
    const rows = new Map();
    group.forEach((cell) => {
      const y = Math.floor(cell / width);
      if (y >= height / 2) {
        return;
      }
      if (!rows.has(y)) {
        rows.set(y, []);
      }
      rows.get(y).push(cell);
    });

    [...rows.values()].forEach((line) => {
      applyLine(line.sort((left, right) => left - right), 1, false);
    });
  });

  return [...targetSet].sort((left, right) => left - right);
}

function addOptimalCellLayoutCornerRegionPriorityVariants(
  variantsBySignature,
  originalTarget,
  originalSignature,
  data,
) {
  const width = Math.max(0, Math.floor(Number(data.width || 0)));
  const height = Math.max(0, Math.floor(Number(data.height || 0)));
  if (!width || !height) {
    return;
  }

  const groups = buildOptimalCellLayoutRegionGroups(width, height);
  if (groups.length < 16) {
    return;
  }

  const pairTargets = [];
  OPTIMAL_CELL_LAYOUT_CORNER_REGION_PRIORITY_PAIRS.forEach((pair) => {
    const target = buildOptimalCellLayoutCornerRegionPriorityTarget(
      originalTarget,
      groups,
      [pair],
      width,
      height,
    );
    if (target) {
      const repairedTarget = applyOptimalCellLayoutPreferredLineRepairs(target, data);
      pairTargets.push({
        target: repairedTarget,
        bonus: pair.preferred === 5
          ? OPTIMAL_CELL_LAYOUT_OUTER_CORNER_REGION_REBALANCE_BONUS
            + OPTIMAL_CELL_LAYOUT_COMBINED_PREFERRED_BONUS
          : 0,
      });
      pairTargets.push({
        target,
        bonus: pair.preferred === 5
          ? OPTIMAL_CELL_LAYOUT_OUTER_CORNER_REGION_REBALANCE_BONUS
          : 0,
      });
    }
  });

  const combinedTarget = buildOptimalCellLayoutCornerRegionPriorityTarget(
    originalTarget,
    groups,
    OPTIMAL_CELL_LAYOUT_CORNER_REGION_PRIORITY_PAIRS,
    width,
    height,
  );
  if (combinedTarget) {
    const repairedCombinedTarget = applyOptimalCellLayoutPreferredLineRepairs(combinedTarget, data);
    pairTargets.unshift({
      target: repairedCombinedTarget,
      bonus: OPTIMAL_CELL_LAYOUT_OUTER_CORNER_REGION_REBALANCE_BONUS
        + OPTIMAL_CELL_LAYOUT_COMBINED_PREFERRED_BONUS,
    });
    pairTargets.push({
      target: combinedTarget,
      bonus: OPTIMAL_CELL_LAYOUT_OUTER_CORNER_REGION_REBALANCE_BONUS,
    });
  }

  pairTargets.forEach(({ target, bonus }, index) => {
    addOptimalCellLayoutVariant(
      variantsBySignature,
      target,
      originalTarget,
      originalSignature,
      data,
      false,
      OPTIMAL_CELL_LAYOUT_CORNER_REGION_REBALANCE_BONUS + bonus - index * 15_000,
      {
        allowBorderSideCountChange: true,
        allowSmallComponents: bonus >= OPTIMAL_CELL_LAYOUT_COMBINED_PREFERRED_BONUS,
      },
    );
  });
}

function buildOptimalCellLayoutCornerRegionPriorityTarget(
  originalTarget,
  groups,
  pairs,
  width,
  height,
) {
  const originalSet = new Set(originalTarget);
  const targetSet = new Set(originalTarget);
  const priorityCenterCells = new Set(getOptimalCellLayoutCenterCells(width, height));
  let changed = false;

  pairs.forEach(({ preferred, fallback }) => {
    const preferredGroup = groups[preferred] || [];
    const fallbackGroup = groups[fallback] || [];
    if (!preferredGroup.length || !fallbackGroup.length) {
      return;
    }

    const preferredCount = preferredGroup.reduce((count, cell) => (
      count + Number(targetSet.has(cell))
    ), 0);
    const fallbackCount = fallbackGroup.reduce((count, cell) => (
      count + Number(targetSet.has(cell))
    ), 0);
    const totalCount = preferredCount + fallbackCount;
    const nextPreferredCount = Math.min(preferredGroup.length, totalCount);
    const nextFallbackCount = totalCount - nextPreferredCount;

    if (nextPreferredCount <= preferredCount) {
      return;
    }

    const preferredCells = selectOptimalCellsForGroup(
      preferredGroup,
      nextPreferredCount,
      "center-compact",
      width,
      height,
      priorityCenterCells,
    );
    const fallbackCells = selectOptimalCellsTowardAnchor(
      fallbackGroup,
      nextFallbackCount,
      preferredCells,
      width,
      height,
      priorityCenterCells,
    );

    preferredGroup.forEach((cell) => targetSet.delete(cell));
    fallbackGroup.forEach((cell) => targetSet.delete(cell));
    preferredCells.forEach((cell) => targetSet.add(cell));
    fallbackCells.forEach((cell) => targetSet.add(cell));
    changed = true;
  });

  if (!changed) {
    return null;
  }

  const result = [...targetSet].sort((left, right) => left - right);
  return getTargetSignature(result) === getTargetSignature(originalTarget) ? null : result;
}

function selectOptimalCellsTowardAnchor(
  group,
  count,
  anchorCells,
  width,
  height,
  priorityCenterCells = new Set(),
) {
  if (count <= 0) {
    return [];
  }
  if (count >= group.length) {
    return [...group];
  }

  const priorityCells = group.filter((cell) => priorityCenterCells.has(cell));
  const prioritySet = new Set(priorityCells);
  const remainingCount = count - priorityCells.length;
  if (remainingCount <= 0) {
    return priorityCells.slice(0, count);
  }

  const anchors = anchorCells.length ? anchorCells : group;
  const sorted = group
    .filter((cell) => !prioritySet.has(cell))
    .sort((left, right) => (
      getMinManhattanDistanceToCells(left, anchors, width)
        - getMinManhattanDistanceToCells(right, anchors, width)
      || getOptimalCellOrderScore(left, "center-compact", false, width, height)
        - getOptimalCellOrderScore(right, "center-compact", false, width, height)
      || left - right
    ));

  return [
    ...priorityCells,
    ...sorted.slice(0, remainingCount),
  ];
}

function getMinManhattanDistanceToCells(cell, anchorCells, width) {
  const x = cell % width;
  const y = Math.floor(cell / width);
  return anchorCells.reduce((best, anchor) => {
    const anchorX = anchor % width;
    const anchorY = Math.floor(anchor / width);
    return Math.min(best, Math.abs(x - anchorX) + Math.abs(y - anchorY));
  }, Number.POSITIVE_INFINITY);
}

function addOptimalCellLayoutInternalAttachmentVariants(
  variantsBySignature,
  originalTarget,
  originalSignature,
  data,
) {
  const width = Math.max(0, Math.floor(Number(data.width || 0)));
  const height = Math.max(0, Math.floor(Number(data.height || 0)));
  if (!width || !height) {
    return;
  }

  const groups = buildOptimalCellLayoutRegionGroups(width, height);
  if (!groups.length) {
    return;
  }

  const originalSet = new Set(originalTarget);
  const requiredCenterCells = getOptimalCellLayoutRequiredCenterCells(originalSet, width, height);
  const priorityCenterCells = new Set(getOptimalCellLayoutCenterCells(width, height));
  const swaps = [];
  groups.forEach((group, groupIndex) => {
    if (groupIndex < OPTIMAL_CELL_LAYOUT_FLEXIBLE_REGION_START + 8) {
      return;
    }

    const selectedCount = group.reduce((count, cell) => count + Number(originalSet.has(cell)), 0);
    const emptyCount = group.length - selectedCount;
    const hasMissingPriorityCenterCell = group.some((cell) => (
      priorityCenterCells.has(cell) && !originalSet.has(cell)
    ));
    const usePriorityOnlyAdditions = selectedCount < emptyCount;
    if (
      selectedCount <= 0
      || emptyCount <= 0
      || (usePriorityOnlyAdditions && !hasMissingPriorityCenterCell)
    ) {
      return;
    }

    const additions = group
      .filter((cell) => (
        !originalSet.has(cell)
        && (!usePriorityOnlyAdditions || priorityCenterCells.has(cell))
        && !isOptimalCellLayoutBorderCell(cell, width, height)
      ))
      .map((cell) => ({
        cell,
        groupIndex,
        score: getOptimalCellLayoutInternalAdditionScore(
          cell,
          originalSet,
          width,
          height,
          priorityCenterCells,
        ),
      }))
      .filter(({ score }) => score > 0)
      .sort((left, right) => right.score - left.score || left.cell - right.cell)
      .slice(0, OPTIMAL_CELL_LAYOUT_INTERNAL_REPAIR_CANDIDATES_PER_GROUP);

    const removals = group
      .filter((cell) => (
        originalSet.has(cell)
        && !requiredCenterCells.has(cell)
        && !isOptimalCellLayoutBorderCell(cell, width, height)
      ))
      .map((cell) => ({
        cell,
        groupIndex,
        score: getOptimalCellLayoutInternalRemovalScore(cell, originalSet, width, height),
      }))
      .filter(({ score }) => score > 0)
      .sort((left, right) => right.score - left.score || left.cell - right.cell)
      .slice(0, OPTIMAL_CELL_LAYOUT_INTERNAL_REPAIR_CANDIDATES_PER_GROUP);

    additions.forEach((addition) => {
      removals.forEach((removal) => {
        if (addition.cell === removal.cell) {
          return;
        }

        swaps.push({
          groupIndex,
          addCell: addition.cell,
          removeCell: removal.cell,
          score: addition.score + removal.score,
        });
      });
    });
  });

  const orderedSwaps = swaps
    .sort((left, right) => (
      right.score - left.score
      || left.groupIndex - right.groupIndex
      || left.addCell - right.addCell
      || left.removeCell - right.removeCell
    ))
    .slice(0, OPTIMAL_CELL_LAYOUT_INTERNAL_REPAIR_CANDIDATES_PER_GROUP * groups.length);

  orderedSwaps.slice(0, OPTIMAL_CELL_LAYOUT_INTERNAL_REPAIR_CANDIDATES_PER_GROUP * 2)
    .forEach((swap) => {
      addOptimalCellLayoutInternalSwapVariant(
        variantsBySignature,
        originalTarget,
        originalSignature,
        data,
        [swap],
      );
    });

  for (
    let seedIndex = 0;
    seedIndex < Math.min(OPTIMAL_CELL_LAYOUT_INTERNAL_REPAIR_CANDIDATES_PER_GROUP, orderedSwaps.length);
    seedIndex += 1
  ) {
    const selectedSwaps = [];
    const usedAddCells = new Set();
    const usedRemoveCells = new Set();

    for (let index = seedIndex; index < orderedSwaps.length; index += 1) {
      const swap = orderedSwaps[index];
      if (selectedSwaps.length >= OPTIMAL_CELL_LAYOUT_INTERNAL_REPAIR_MAX_SWAPS) {
        break;
      }
      if (usedAddCells.has(swap.addCell) || usedRemoveCells.has(swap.removeCell)) {
        continue;
      }
      if (usedRemoveCells.has(swap.addCell) || usedAddCells.has(swap.removeCell)) {
        continue;
      }

      selectedSwaps.push(swap);
      usedAddCells.add(swap.addCell);
      usedRemoveCells.add(swap.removeCell);
    }

    if (selectedSwaps.length >= 2) {
      addOptimalCellLayoutInternalSwapVariant(
        variantsBySignature,
        originalTarget,
        originalSignature,
        data,
        selectedSwaps,
      );
    }
  }
}

function addOptimalCellLayoutInternalSwapVariant(
  variantsBySignature,
  originalTarget,
  originalSignature,
  data,
  swaps,
) {
  const targetSet = new Set(originalTarget);
  swaps.forEach(({ addCell, removeCell }) => {
    targetSet.delete(removeCell);
    targetSet.add(addCell);
  });

  const swapScore = swaps.reduce((sum, swap) => sum + swap.score, 0);
  addOptimalCellLayoutVariant(
    variantsBySignature,
    [...targetSet],
    originalTarget,
    originalSignature,
    data,
    false,
    OPTIMAL_CELL_LAYOUT_INTERNAL_REPAIR_BONUS * swaps.length + Math.round(swapScore),
  );
}

function getOptimalCellLayoutInternalAdditionScore(
  cell,
  targetSet,
  width,
  height,
  priorityCenterCells = new Set(),
) {
  const selectedNeighbors = getTargetNeighborCells(cell, targetSet, width, height);
  const centerBonus = priorityCenterCells.has(cell) ? OPTIMAL_CELL_LAYOUT_CENTER_PRIORITY_BONUS : 0;
  if (!centerBonus && selectedNeighbors.length < 2) {
    return 0;
  }

  const diagonalSelectedCount = getDiagonalCells(cell, width, height)
    .reduce((count, neighbor) => count + Number(targetSet.has(neighbor)), 0);
  const oppositeSideBonus = hasOppositeSelectedNeighbors(cell, targetSet, width, height) ? 5_000 : 0;
  const filledPocketBonus = selectedNeighbors.length >= 3 ? 7_500 : 0;

  return centerBonus
    + selectedNeighbors.length * 9_000
    + diagonalSelectedCount * 900
    + oppositeSideBonus
    + filledPocketBonus;
}

function getOptimalCellLayoutInternalRemovalScore(cell, targetSet, width, height) {
  const selectedNeighbors = getTargetNeighborCells(cell, targetSet, width, height);
  const diagonalSelectedCount = getDiagonalCells(cell, width, height)
    .reduce((count, neighbor) => count + Number(targetSet.has(neighbor)), 0);
  const weakNeighborPenalty = selectedNeighbors.reduce((penalty, neighbor) => {
    const neighborDegree = getTargetNeighborCells(neighbor, targetSet, width, height).length;
    return penalty + (neighborDegree <= 2 ? 5_000 : 0);
  }, 0);

  if (selectedNeighbors.length <= 1) {
    return 45_000 + (1 - selectedNeighbors.length) * 35_000 + diagonalSelectedCount * 700;
  }

  const oppositeSideBonus = hasOppositeSelectedNeighbors(cell, targetSet, width, height) ? 3_000 : 0;
  return selectedNeighbors.length * 5_500
    + diagonalSelectedCount * 700
    + oppositeSideBonus
    - weakNeighborPenalty;
}

function getDiagonalCells(cell, width, height) {
  const x = cell % width;
  const y = Math.floor(cell / width);
  const diagonals = [];
  if (x > 0 && y > 0) {
    diagonals.push(cell - width - 1);
  }
  if (x + 1 < width && y > 0) {
    diagonals.push(cell - width + 1);
  }
  if (x > 0 && y + 1 < height) {
    diagonals.push(cell + width - 1);
  }
  if (x + 1 < width && y + 1 < height) {
    diagonals.push(cell + width + 1);
  }
  return diagonals;
}

function hasOppositeSelectedNeighbors(cell, targetSet, width, height) {
  const x = cell % width;
  const y = Math.floor(cell / width);
  return (
    x > 0
    && x + 1 < width
    && targetSet.has(cell - 1)
    && targetSet.has(cell + 1)
  ) || (
    y > 0
    && y + 1 < height
    && targetSet.has(cell - width)
    && targetSet.has(cell + width)
  );
}

function isContiguousOptimalCellLayoutWindow(window, step) {
  for (let index = 1; index < window.length; index += 1) {
    if (window[index] - window[index - 1] !== step) {
      return false;
    }
  }
  return true;
}

function getOptimalCellLayoutEdgeLines(width, height) {
  const top = Array.from({ length: width }, (_, x) => x);
  const right = Array.from({ length: height }, (_, y) => y * width + width - 1);
  const bottom = Array.from({ length: width }, (_, offset) => (height - 1) * width + width - 1 - offset);
  const left = Array.from({ length: height }, (_, offset) => (height - 1 - offset) * width);
  return [top, right, bottom, left];
}

function hasGroupedOptimalCellLayoutSelection(states) {
  for (let index = 1; index < states.length; index += 1) {
    if (states[index] === 1 && states[index - 1] === 1) {
      return true;
    }
  }
  return false;
}

function getTargetSignature(target) {
  return target.join(",");
}

function hasInvalidSmallOptimalCellLayoutComponent(target, data) {
  const width = Math.max(0, Math.floor(Number(data.width || 0)));
  const height = Math.max(0, Math.floor(Number(data.height || 0)));
  if (!width || !height || !target.length) {
    return false;
  }

  return getSmallComponentPenalty(new Set(target), width, height) > 0;
}

function hasImpossibleOptimalCellLayoutComponents(target, data) {
  const width = Math.max(0, Math.floor(Number(data.width || 0)));
  const height = Math.max(0, Math.floor(Number(data.height || 0)));
  if (!target.length) {
    return false;
  }
  if (!width || !height) {
    return true;
  }

  const targetSet = new Set(target);
  if (targetSet.size !== target.length) {
    return true;
  }

  const pieceCounts = data.pieceCounts || {};
  const remainingFourPieces = getRemainingPieceCountBySize(pieceCounts, 4);
  const remainingFivePieces = getRemainingPieceCountBySize(pieceCounts, 5);
  if (!remainingFourPieces && !remainingFivePieces) {
    return true;
  }

  const componentSizes = getTargetComponentSizes(target, width, height);
  return !canFillComponentSizes(
    componentSizes,
    remainingFourPieces,
    remainingFivePieces,
    target.length,
  );
}

function getRemainingPieceCountBySize(pieceCounts, cellCount) {
  return PIECE_IDS.reduce((sum, pieceId) => (
    sum + (getPieceCellCount(pieceId) === cellCount
      ? Math.max(0, Math.floor(Number(pieceCounts[pieceId] || 0)))
      : 0)
  ), 0);
}

function getPieceCellCount(pieceId) {
  return (PIECE_SHAPES[pieceId] || [])
    .reduce((sum, row) => sum + row.reduce((rowSum, value) => rowSum + Number(value > 0), 0), 0);
}

function getTargetComponentSizes(target, width, height) {
  const remaining = new Set(target);
  const sizes = [];

  target.forEach((start) => {
    if (!remaining.delete(start)) {
      return;
    }

    let size = 0;
    const stack = [start];
    while (stack.length) {
      const cell = stack.pop();
      size += 1;
      getNeighborCells(cell, width, height).forEach((neighbor) => {
        if (remaining.delete(neighbor)) {
          stack.push(neighbor);
        }
      });
    }
    sizes.push(size);
  });

  return sizes;
}

function canFillComponentSizes(componentSizes, remainingFourPieces, remainingFivePieces, remainingCells) {
  let possibleFourUsage = new Set([0]);
  let processedSize = 0;

  for (const componentSize of componentSizes) {
    const allocations = getComponentFourAllocations(
      componentSize,
      remainingFourPieces,
      remainingFivePieces,
    );
    if (!allocations.length) {
      return false;
    }

    const nextUsage = new Set();
    possibleFourUsage.forEach((usedFourPieces) => {
      allocations.forEach((fourPiecesForComponent) => {
        const totalFourPieces = usedFourPieces + fourPiecesForComponent;
        if (totalFourPieces > remainingFourPieces) {
          return;
        }

        const totalProcessedSize = processedSize + componentSize;
        const filledByFour = totalFourPieces * 4;
        if (totalProcessedSize < filledByFour) {
          return;
        }

        const remainingAfterFour = totalProcessedSize - filledByFour;
        if (remainingAfterFour % 5 !== 0) {
          return;
        }

        const usedFivePieces = remainingAfterFour / 5;
        if (usedFivePieces <= remainingFivePieces) {
          nextUsage.add(totalFourPieces);
        }
      });
    });

    if (!nextUsage.size) {
      return false;
    }

    processedSize += componentSize;
    possibleFourUsage = nextUsage;
  }

  for (const usedFourPieces of possibleFourUsage) {
    const filledByFour = usedFourPieces * 4;
    if (remainingCells < filledByFour) {
      continue;
    }

    const remainingAfterFour = remainingCells - filledByFour;
    if (remainingAfterFour % 5 !== 0) {
      continue;
    }

    const usedFivePieces = remainingAfterFour / 5;
    if (usedFivePieces <= remainingFivePieces) {
      return true;
    }
  }

  return false;
}

function getComponentFourAllocations(componentSize, maxFourPieces, maxFivePieces) {
  const allocations = [];
  for (
    let fourPieces = 0;
    fourPieces <= Math.min(maxFourPieces, Math.floor(componentSize / 4));
    fourPieces += 1
  ) {
    const remainingSize = componentSize - fourPieces * 4;
    if (remainingSize % 5 !== 0) {
      continue;
    }

    const fivePieces = remainingSize / 5;
    if (fivePieces <= maxFivePieces) {
      allocations.push(fourPieces);
    }
  }
  return allocations;
}

function getOptimalCellLayoutChangePenalty(target, originalTarget, data) {
  const targetSet = new Set(target);
  const originalSet = new Set(originalTarget);
  let changedCells = 0;

  target.forEach((cell) => {
    if (!originalSet.has(cell)) {
      changedCells += 1;
    }
  });

  originalTarget.forEach((cell) => {
    if (!targetSet.has(cell)) {
      changedCells += 1;
    }
  });

  return changedCells * OPTIMAL_CELL_LAYOUT_CHANGED_CELL_PENALTY;
}

function hasOptimalCellLayoutBorderSideCountChange(target, originalTarget, data) {
  const width = Math.max(0, Math.floor(Number(data.width || 0)));
  const height = Math.max(0, Math.floor(Number(data.height || 0)));
  const targetCounts = getOptimalCellLayoutBorderSideCounts(target, width, height);
  const originalCounts = getOptimalCellLayoutBorderSideCounts(originalTarget, width, height);
  return targetCounts.some((count, index) => count !== originalCounts[index]);
}

function hasRemovedOptimalCellLayoutRequiredCenterCell(target, originalTarget, data) {
  const width = Math.max(0, Math.floor(Number(data.width || 0)));
  const height = Math.max(0, Math.floor(Number(data.height || 0)));
  if (!width || !height) {
    return false;
  }

  const targetSet = new Set(target);
  const originalSet = new Set(originalTarget);
  return getOptimalCellLayoutCenterCells(width, height)
    .some((cell) => originalSet.has(cell) && !targetSet.has(cell));
}

function getOptimalCellLayoutRequiredCenterCells(targetSet, width, height) {
  return new Set(
    getOptimalCellLayoutCenterCells(width, height)
      .filter((cell) => targetSet.has(cell)),
  );
}

function getOptimalCellLayoutCenterCells(width, height) {
  if (!width || !height) {
    return [];
  }

  const left = Math.floor((width - 1) / 2);
  const right = Math.ceil((width - 1) / 2);
  const top = Math.floor((height - 1) / 2);
  const bottom = Math.ceil((height - 1) / 2);
  return [...new Set([
    top * width + left,
    top * width + right,
    bottom * width + left,
    bottom * width + right,
  ])];
}

function getOptimalCellLayoutBorderSideCounts(target, width, height) {
  const counts = [0, 0, 0, 0];
  target.forEach((cell) => {
    const side = getOptimalCellLayoutBorderSide(cell, width, height);
    if (side >= 0) {
      counts[side] += 1;
    }
  });
  return counts;
}

function isOptimalCellLayoutBorderCell(cell, width, height) {
  return getOptimalCellLayoutBorderSide(cell, width, height) >= 0;
}

function getOptimalCellLayoutBorderSide(cell, width, height) {
  if (!width || !height) {
    return -1;
  }
  const x = cell % width;
  const y = Math.floor(cell / width);
  if (y === 0) {
    return 0;
  }
  if (x + 1 === width) {
    return 1;
  }
  if (y + 1 === height) {
    return 2;
  }
  if (x === 0) {
    return 3;
  }
  return -1;
}

function selectOptimalCellsForGroup(group, count, strategy, width, height, priorityCenterCells = new Set()) {
  if (count <= 0) {
    return [];
  }
  if (count >= group.length) {
    return [...group];
  }

  const priorityCells = group.filter((cell) => priorityCenterCells.has(cell));
  const prioritySet = new Set(priorityCells);
  const remainingCount = count - priorityCells.length;
  if (remainingCount <= 0) {
    return priorityCells.slice(0, count);
  }

  const selectableGroup = group.filter((cell) => !prioritySet.has(cell));
  const emptyCount = group.length - count;
  const useHoleOrder = emptyCount < count;
  const sorted = selectableGroup.sort((left, right) => (
    getOptimalCellOrderScore(left, strategy, useHoleOrder, width, height)
      - getOptimalCellOrderScore(right, strategy, useHoleOrder, width, height)
      || left - right
  ));

  if (useHoleOrder) {
    const holes = new Set(sorted.slice(0, emptyCount));
    return [
      ...priorityCells,
      ...selectableGroup.filter((cell) => !holes.has(cell)),
    ];
  }

  return [
    ...priorityCells,
    ...sorted.slice(0, remainingCount),
  ];
}

function getOptimalCellOrderScore(cell, strategy, useHoleOrder, width, height) {
  const x = cell % width;
  const y = Math.floor(cell / width);
  const centerX = (width - 1) / 2;
  const centerY = (height - 1) / 2;
  const dx = x - centerX;
  const dy = y - centerY;
  const distance = Math.abs(dx) + Math.abs(dy);
  const checker = (x + y) & 1;

  if (strategy === "checker-even") {
    return (checker === 0 ? 0 : 100) + distance;
  }
  if (strategy === "checker-odd") {
    return (checker === 1 ? 0 : 100) + distance;
  }
  if (strategy === "edge-checker-even") {
    return getOptimalCellLayoutEdgeCheckerScore(checker, 0, distance, x, y, width, height);
  }
  if (strategy === "edge-checker-odd") {
    return getOptimalCellLayoutEdgeCheckerScore(checker, 1, distance, x, y, width, height);
  }
  if (strategy === "center-compact") {
    return useHoleOrder ? -distance : distance;
  }
  if (strategy === "center-hollow") {
    return useHoleOrder ? distance : -distance;
  }

  const direction = getOptimalCellLayoutDirection(strategy);
  const projection = dx * direction.x + dy * direction.y;
  return useHoleOrder ? -projection : projection;
}

function getOptimalCellLayoutEdgeCheckerScore(checker, preferredChecker, distance, x, y, width, height) {
  const edgeDistance = Math.min(x, y, width - 1 - x, height - 1 - y);
  return (checker === preferredChecker ? 0 : 200)
    + edgeDistance * 20
    + distance;
}

function getOptimalCellLayoutDirection(strategy) {
  switch (strategy) {
    case "hole-east":
      return { x: 1, y: 0 };
    case "hole-west":
      return { x: -1, y: 0 };
    case "hole-south":
      return { x: 0, y: 1 };
    case "hole-north":
      return { x: 0, y: -1 };
    case "hole-northeast":
      return { x: 1, y: -1 };
    case "hole-southeast":
      return { x: 1, y: 1 };
    case "hole-southwest":
      return { x: -1, y: 1 };
    case "hole-northwest":
      return { x: -1, y: -1 };
    default:
      return { x: 1, y: 0 };
  }
}

function scoreTargetLayout(target, data) {
  const width = Math.max(0, Math.floor(Number(data.width || 0)));
  const height = Math.max(0, Math.floor(Number(data.height || 0)));
  if (!width || !height || !target.length) {
    return 0;
  }

  const targetSet = new Set(target);
  const coverageCounts = new Map(target.map((cell) => [cell, 0]));
  const pieceCounts = data.pieceCounts || {};

  PIECE_IDS.forEach((pieceId) => {
    if (Math.max(0, Math.floor(Number(pieceCounts[pieceId] || 0))) <= 0) {
      return;
    }

    getPieceTransformations(pieceId).forEach((transform) => {
      for (let y = 0; y <= height - transform.height; y += 1) {
        for (let x = 0; x <= width - transform.width; x += 1) {
          const cells = transform.cells.map(([cellX, cellY]) => (y + cellY) * width + x + cellX);
          if (!cells.every((cell) => targetSet.has(cell))) {
            continue;
          }
          cells.forEach((cell) => {
            coverageCounts.set(cell, coverageCounts.get(cell) + 1);
          });
        }
      }
    });
  });

  let minCoverage = Number.POSITIVE_INFINITY;
  let coverageSum = 0;
  let lowCoverage = 0;
  let zeroCoverage = 0;
  coverageCounts.forEach((count) => {
    minCoverage = Math.min(minCoverage, count);
    coverageSum += count;
    if (count <= 2) {
      lowCoverage += 1;
    }
    if (count === 0) {
      zeroCoverage += 1;
    }
  });

  return minCoverage * 10_000
    + (coverageSum / target.length) * 20
    - lowCoverage * 120
    - zeroCoverage * 5_000
    - getSmallComponentPenalty(targetSet, width, height)
    - getWeakAttachmentPenalty(targetSet, width, height)
    + getOptimalCellLayoutCenterPriorityScore(targetSet, width, height)
    + getEmpiricalLayoutPatternScore(targetSet, width, height);
}

function getOptimalCellLayoutCenterPriorityScore(targetSet, width, height) {
  return getOptimalCellLayoutCenterCells(width, height)
    .reduce((score, cell) => (
      score + (targetSet.has(cell) ? OPTIMAL_CELL_LAYOUT_CENTER_SCORE : 0)
    ), 0);
}

function getSmallComponentPenalty(targetSet, width, height) {
  const visited = new Set();
  let penalty = 0;
  targetSet.forEach((start) => {
    if (visited.has(start)) {
      return;
    }

    const stack = [start];
    visited.add(start);
    let size = 0;
    while (stack.length) {
      const cell = stack.pop();
      size += 1;
      getNeighborCells(cell, width, height).forEach((neighbor) => {
        if (targetSet.has(neighbor) && !visited.has(neighbor)) {
          visited.add(neighbor);
          stack.push(neighbor);
        }
      });
    }

    if (size < 4) {
      penalty += 10_000;
    } else if (size % 5 === 1) {
      penalty += 250;
    }
  });
  return penalty;
}

function getNeighborCells(cell, width, height) {
  const x = cell % width;
  const y = Math.floor(cell / width);
  const neighbors = [];
  if (x > 0) {
    neighbors.push(cell - 1);
  }
  if (x + 1 < width) {
    neighbors.push(cell + 1);
  }
  if (y > 0) {
    neighbors.push(cell - width);
  }
  if (y + 1 < height) {
    neighbors.push(cell + width);
  }
  return neighbors;
}

function getWeakAttachmentPenalty(targetSet, width, height) {
  let penalty = 0;
  targetSet.forEach((cell) => {
    const neighbors = getTargetNeighborCells(cell, targetSet, width, height);
    if (neighbors.length === 0) {
      penalty += 100_000;
      return;
    }

    if (neighbors.length === 1) {
      penalty += 2_500;
      const nextNeighbors = getTargetNeighborCells(neighbors[0], targetSet, width, height);
      if (nextNeighbors.length <= 2) {
        penalty += 1_200;
      }
      return;
    }

    if (neighbors.length === 2 && areOppositeNeighbors(cell, neighbors, width)) {
      penalty += 160;
    } else if (neighbors.length === 2) {
      penalty += 80;
    }
  });

  return penalty;
}

function getEmpiricalLayoutPatternScore(targetSet, width, height) {
  const groups = buildOptimalCellLayoutRegionGroups(width, height);
  if (!groups.length) {
    return 0;
  }

  let score = 0;
  groups.forEach((group) => {
    const selectedCount = group.reduce((count, cell) => count + Number(targetSet.has(cell)), 0);
    const emptyCount = group.length - selectedCount;
    if (selectedCount <= 0 || emptyCount <= 0) {
      return;
    }

    if (selectedCount < emptyCount) {
      score += getSparseRegionSelectionPatternScore(group, targetSet, width);
    } else {
      score += getSeparatedHoleScore(group, targetSet, width, height);
      score += getRegionRunPatternScore(group, targetSet, width);
      score += getAlternatingWindowPatternScore(group, targetSet, width);
    }
  });

  return score;
}

function getSeparatedHoleScore(group, targetSet, width, height) {
  const groupSet = new Set(group);
  const holeSet = new Set(group.filter((cell) => !targetSet.has(cell)));
  let score = 0;

  holeSet.forEach((cell) => {
    const holeNeighbors = getNeighborCells(cell, width, height)
      .filter((neighbor) => groupSet.has(neighbor) && holeSet.has(neighbor));
    const selectedNeighbors = getNeighborCells(cell, width, height)
      .filter((neighbor) => groupSet.has(neighbor) && targetSet.has(neighbor));

    if (holeNeighbors.length === 0) {
      score += 360;
    } else {
      score -= holeNeighbors.length * 2_400;
    }

    if (selectedNeighbors.length >= 2) {
      score += 140;
    }
  });

  return score;
}

function getRegionRunPatternScore(group, targetSet, width) {
  const rows = new Map();
  const cols = new Map();
  group.forEach((cell) => {
    const x = cell % width;
    const y = Math.floor(cell / width);
    if (!rows.has(y)) {
      rows.set(y, []);
    }
    if (!cols.has(x)) {
      cols.set(x, []);
    }
    rows.get(y).push(cell);
    cols.get(x).push(cell);
  });

  let score = 0;
  [...rows.values(), ...cols.values()].forEach((line) => {
    if (line.length < 4) {
      return;
    }

    line.sort((left, right) => left - right);
    const states = line.map((cell) => targetSet.has(cell));
    if (states.every(Boolean) || states.every((value) => !value)) {
      return;
    }

    let transitions = 0;
    let currentRun = 1;
    let longestHoleRun = 1;
    for (let index = 1; index < states.length; index += 1) {
      if (states[index] === states[index - 1]) {
        currentRun += 1;
      } else {
        transitions += 1;
        if (!states[index - 1]) {
          longestHoleRun = Math.max(longestHoleRun, currentRun);
        }
        currentRun = 1;
      }
    }

    if (!states[states.length - 1]) {
      longestHoleRun = Math.max(longestHoleRun, currentRun);
    }

    score += Math.min(transitions, 4) * OPTIMAL_CELL_LAYOUT_TRANSITION_SCORE;
    if (longestHoleRun >= 3) {
      score -= (longestHoleRun - 2) * OPTIMAL_CELL_LAYOUT_LONG_HOLE_RUN_PENALTY;
    }
  });

  return score;
}

function getSparseRegionSelectionPatternScore(group, targetSet, width) {
  const rows = new Map();
  const cols = new Map();
  group.forEach((cell) => {
    const x = cell % width;
    const y = Math.floor(cell / width);
    if (!rows.has(y)) {
      rows.set(y, []);
    }
    if (!cols.has(x)) {
      cols.set(x, []);
    }
    rows.get(y).push(cell);
    cols.get(x).push(cell);
  });

  let score = 0;
  [...rows.values(), ...cols.values()].forEach((line) => {
    if (line.length < 3) {
      return;
    }

    line.sort((left, right) => left - right);
    const states = line.map((cell) => Number(targetSet.has(cell)));
    const selectedCount = states.reduce((count, value) => count + value, 0);
    if (!selectedCount || selectedCount === states.length) {
      return;
    }

    let currentRun = states[0] ? 1 : 0;
    for (let index = 0; index < states.length; index += 1) {
      const selected = states[index] === 1;
      if (!selected) {
        if (currentRun >= 2) {
          score -= (currentRun - 1) * OPTIMAL_CELL_LAYOUT_SPARSE_SELECTED_PAIR_PENALTY;
        }
        if (currentRun >= 3) {
          score -= (currentRun - 2) * OPTIMAL_CELL_LAYOUT_SPARSE_SELECTED_RUN_PENALTY;
        }
        currentRun = 0;
        continue;
      }

      if (index > 0 && states[index - 1] === 1) {
        currentRun += 1;
      } else {
        currentRun = 1;
      }

      const leftSelected = index > 0 && states[index - 1] === 1;
      const rightSelected = index + 1 < states.length && states[index + 1] === 1;
      if (!leftSelected && !rightSelected) {
        score += OPTIMAL_CELL_LAYOUT_SPARSE_ISOLATED_SCORE;
      }
    }

    if (currentRun >= 2) {
      score -= (currentRun - 1) * OPTIMAL_CELL_LAYOUT_SPARSE_SELECTED_PAIR_PENALTY;
    }
    if (currentRun >= 3) {
      score -= (currentRun - 2) * OPTIMAL_CELL_LAYOUT_SPARSE_SELECTED_RUN_PENALTY;
    }

    for (let index = 0; index <= states.length - 4; index += 1) {
      const window = states.slice(index, index + 4).join("");
      if (window === "1010" || window === "0101") {
        score += OPTIMAL_CELL_LAYOUT_SPARSE_ALTERNATING_4_SCORE;
      } else if (window === "1100" || window === "0011" || window === "0110") {
        score -= OPTIMAL_CELL_LAYOUT_GROUPED_4_PENALTY;
      }
    }

    for (let index = 0; index <= states.length - 5; index += 1) {
      const window = states.slice(index, index + 5).join("");
      if (window === "10101" || window === "01010") {
        score += OPTIMAL_CELL_LAYOUT_SPARSE_ALTERNATING_5_SCORE;
      } else if (
        window === "11100"
        || window === "00111"
        || window === "01110"
      ) {
        score -= OPTIMAL_CELL_LAYOUT_GROUPED_5_PENALTY;
      }
    }
  });

  return score;
}

function getAlternatingWindowPatternScore(group, targetSet, width) {
  const rows = new Map();
  const cols = new Map();
  group.forEach((cell) => {
    const x = cell % width;
    const y = Math.floor(cell / width);
    if (!rows.has(y)) {
      rows.set(y, []);
    }
    if (!cols.has(x)) {
      cols.set(x, []);
    }
    rows.get(y).push(cell);
    cols.get(x).push(cell);
  });

  let score = 0;
  [...rows.values(), ...cols.values()].forEach((line) => {
    line.sort((left, right) => left - right);
    const states = line.map((cell) => Number(targetSet.has(cell)));
    for (let index = 0; index <= states.length - 4; index += 1) {
      const window = states.slice(index, index + 4).join("");
      if (window === "1010" || window === "0101") {
        score += OPTIMAL_CELL_LAYOUT_ALTERNATING_4_SCORE;
      } else if (
        window === "1100"
        || window === "0011"
        || window === "0110"
        || window === "1001"
      ) {
        score -= OPTIMAL_CELL_LAYOUT_GROUPED_4_PENALTY;
      }
    }

    for (let index = 0; index <= states.length - 5; index += 1) {
      const window = states.slice(index, index + 5).join("");
      if (window === "10101" || window === "01010") {
        score += OPTIMAL_CELL_LAYOUT_ALTERNATING_5_SCORE;
      } else if (
        window === "11000"
        || window === "00111"
        || window === "11100"
        || window === "00011"
      ) {
        score -= OPTIMAL_CELL_LAYOUT_GROUPED_5_PENALTY;
      }
    }
  });

  return score;
}

function getTargetNeighborCells(cell, targetSet, width, height) {
  return getNeighborCells(cell, width, height).filter((neighbor) => targetSet.has(neighbor));
}

function areOppositeNeighbors(cell, neighbors, width) {
  if (neighbors.length !== 2) {
    return false;
  }

  const [left, right] = neighbors;
  return Math.abs(left - right) === 2 || Math.abs(left - right) === width * 2;
}

function getPieceTransformations(pieceId) {
  if (pieceTransformCache.has(pieceId)) {
    return pieceTransformCache.get(pieceId);
  }

  const baseCells = getCellsFromShape(PIECE_SHAPES[pieceId] || []);
  const seen = new Set();
  const transformations = [];
  for (const flipX of [false, true]) {
    for (let rotation = 0; rotation < 4; rotation += 1) {
      const cells = normalizeRelativeCells(baseCells.map((cell) => transformPoint(cell, flipX, rotation)));
      const signature = cells.map(([x, y]) => `${x}:${y}`).join("|");
      if (seen.has(signature)) {
        continue;
      }
      seen.add(signature);
      transformations.push({
        cells,
        width: Math.max(...cells.map(([x]) => x)) + 1,
        height: Math.max(...cells.map(([, y]) => y)) + 1,
      });
    }
  }

  pieceTransformCache.set(pieceId, transformations);
  return transformations;
}

function getCellsFromShape(shape) {
  const cells = [];
  shape.forEach((row, y) => {
    row.forEach((value, x) => {
      if (value > 0) {
        cells.push([x, y]);
      }
    });
  });
  return cells;
}

function transformPoint([x, y], flipX, rotation) {
  let nextX = flipX ? -x : x;
  let nextY = y;
  for (let step = 0; step < rotation; step += 1) {
    [nextX, nextY] = [nextY, -nextX];
  }
  return [nextX, nextY];
}

function normalizeRelativeCells(cells) {
  const minX = Math.min(...cells.map(([x]) => x));
  const minY = Math.min(...cells.map(([, y]) => y));
  return cells
    .map(([x, y]) => [x - minX, y - minY])
    .sort(([leftX, leftY], [rightX, rightY]) => leftY - rightY || leftX - rightX);
}

function buildOptimalCellLayoutRegionGroups(width, height) {
  if (width !== 22 || height !== 20) {
    return [];
  }

  const groups = Array.from({ length: 16 }, () => []);
  const rows = height;
  const cols = width;
  const toIndex = (row, col) => row * width + col;

  for (let i = 0; i < rows / 4; i += 1) {
    for (let j = i; j < rows / 2; j += 1) {
      groups[0].push(toIndex(j, i));
      groups[1].push(toIndex(i, j + 1));
      groups[2].push(toIndex(i, cols - 2 - j));
      groups[3].push(toIndex(j, cols - 1 - i));
      groups[4].push(toIndex(rows - 1 - j, cols - 1 - i));
      groups[5].push(toIndex(rows - 1 - i, cols - 2 - j));
      groups[6].push(toIndex(rows - 1 - i, j + 1));
      groups[7].push(toIndex(rows - 1 - j, i));
    }
  }

  for (let i = rows / 4; i < rows / 2; i += 1) {
    for (let j = i; j < rows / 2; j += 1) {
      groups[8].push(toIndex(j, i));
      groups[9].push(toIndex(i, j + 1));
      groups[10].push(toIndex(3 * rows / 4 - 1 - j, rows / 4 + 1 + i));
      groups[11].push(toIndex(j, cols - 1 - i));
      groups[12].push(toIndex(rows - 1 - j, cols - 1 - i));
      groups[13].push(toIndex(j + rows / 4, i + rows / 4 + 1));
      groups[14].push(toIndex(j + rows / 4, 3 * rows / 4 - i));
      groups[15].push(toIndex(rows - j - 1, i));
    }
  }

  return groups;
}

function getFullLiveProgressMessage(data, result) {
  if (!result.placements.length) {
    return data.useCornerPackages ? "모서리 후보를 준비합니다." : "실시간으로 탐색하고 있습니다.";
  }

  return "실시간으로 탐색하고 있습니다.";
}

function readWasmResult(wasmExports, outputPtr, startTime) {
  const resultLength = wasmExports.last_result_len();
  const outputBytes = new Uint8Array(wasmExports.memory.buffer, outputPtr, resultLength).slice();
  wasmExports.free_buffer(outputPtr, resultLength);
  return decodeWasmResult(outputBytes, startTime);
}

function getFullLiveBatchSize(mode) {
  if (mode === "exact_cover" || mode === "branch_and_bound") {
    return 8000;
  }

  return 12000;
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
  optimizedTarget,
}) {
  self.postMessage({
    type: "done",
    status,
    message,
    placements,
    elapsedMs: Date.now() - startTime,
    iterations,
    engineLabel,
    optimizedTarget,
  });
}
