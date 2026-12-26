import { describe, expect, it } from 'vitest';
import { buildStages, nextBuildStage } from './buildPipelineModel';

describe('BuildPipeline teaching model', () => {
  it('shows the five stages from source through executable', () => {
    expect(buildStages.map((stage) => stage.id)).toEqual(['source', 'assembly', 'object', 'link', 'executable']);
  });

  it('moves one stage at a time and stays inside the pipeline', () => {
    expect(nextBuildStage(0, -1)).toBe(0);
    expect(nextBuildStage(0, 1)).toBe(1);
    expect(nextBuildStage(4, 1)).toBe(4);
  });
});
