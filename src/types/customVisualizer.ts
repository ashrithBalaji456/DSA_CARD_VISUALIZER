export type JavaVersionOption = 'auto' | '8' | '11' | '17' | '21' | '22';

export type ArrayDisplayMode = 'boxes' | 'bars' | 'bars-boxes';

export type StructureLens =
  | 'auto'
  | 'array'
  | 'sliding-window'
  | 'heap-tree'
  | 'dsu'
  | 'stack'
  | 'queue'
  | 'dp-table'
  | 'maze'
  | 'adj-matrix'
  | 'map-table'
  | 'graph'
  | 'linked-list'
  | 'binary-tree'
  | 'raw';

export interface CompileError {
  file?: string;
  line: number;
  column: number;
  kind: string;
  message: string;
}

export interface VariableSnapshot {
  name: string;
  type: string;
  kind: 'primitive' | 'string' | 'ref' | 'null';
  value: string;
  heapId?: string;
  runtimeType?: string;
}

export interface StackFrameSnapshot {
  method: string;
  className: string;
  line: number;
  callId: number | null;
  vars: VariableSnapshot[];
}

export interface HeapRef {
  $ref: string;
}

export type HeapValue = string | number | boolean | null | HeapRef;

export interface MapEntrySnapshot {
  key: HeapValue;
  value: HeapValue;
  bucket?: number;
}

export interface HeapObject {
  id: string;
  type: string;
  rawType: string;
  shape:
    | 'array1d'
    | 'array2d'
    | 'list'
    | 'stack'
    | 'queue'
    | 'priority_queue'
    | 'map'
    | 'set'
    | 'list_node'
    | 'tree_node'
    | 'graph_node'
    | 'object';
  elements?: HeapValue[];
  rows?: HeapValue[][];
  entries?: MapEntrySnapshot[];
  fields?: Record<string, HeapValue>;
  length?: number;
  elemCount: number;
  bytes: number;
  isAux?: boolean;
}

export interface MemoryMetrics {
  stackFrames: number;
  localVars: number;
  heapObjects: number;
  auxObjects: number;
  heapElements: number;
  auxElements: number;
  activeRefs: number;
  estimatedBytes: number;
}

export interface RuntimeCrash {
  type: string;
  message: string;
  line: number;
  className: string;
}

export interface TraceStep {
  step: number;
  line: number;
  className: string;
  code: string;
  stdout: string;
  activeCallId: number | null;
  lineHints?: Record<string, string[]>;
  frames: StackFrameSnapshot[];
  heap: Record<string, HeapObject>;
  memory: MemoryMetrics;
  event?: string;
  error?: RuntimeCrash;
}

export interface CallRecord {
  callId: number;
  parentCallId: number | null;
  className: string;
  method: string;
  args: string;
  depth: number;
  enteredStep: number;
  exitedStep: number | null;
  returnValue: string | null;
  status: 'running' | 'returned' | 'exception';
  memoHit: boolean;
}

export interface TraceSummary {
  totalSteps: number;
  totalCalls: number;
  peakStackDepth: number;
  peakHeapObjects: number;
  peakHeapBytes: number;
  totalAllocations: number;
  truncated: boolean;
  timedOut: boolean;
}

export interface TraceResponse {
  ok: boolean;
  stage: 'complete' | 'compile' | 'runtime_error' | 'input' | 'timeout' | 'environment' | 'internal' | 'request';
  message?: string;
  detectedJavaVersion?: string;
  versionReason?: string;
  compileRelease?: string;
  entryClass?: string;
  wrappedSnippet?: boolean;
  wrapperNote?: string;
  sourceLines?: string[];
  steps?: TraceStep[];
  calls?: CallRecord[];
  stdout?: string;
  stderr?: string;
  truncated?: boolean;
  timedOut?: boolean;
  crash?: RuntimeCrash | null;
  summary?: TraceSummary;
  errors?: CompileError[];
  durationMs?: number;
}

export interface JavaHealthStatus {
  ok: boolean;
  jdkVersion: string | null;
  supportedReleases: string[];
  error?: string;
}
