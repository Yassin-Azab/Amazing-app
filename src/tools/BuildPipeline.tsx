import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { buildStages, nextBuildStage } from './buildPipelineModel';

export function BuildPipeline() {
  const [stageIndex, setStageIndex] = useState(0);
  const stage = buildStages[stageIndex]!;
  return <section className="build-pipeline-tool" aria-label="BuildPipeline teaching model">
    <header className="machine-tool-heading"><div><span>BUILDPIPELINE · TEACHING MODEL</span><small>Follow one small function from source to executable.</small></div><b>{stageIndex + 1} / {buildStages.length}</b></header>
    <div className="build-pipeline-track" aria-label="Build stages">{buildStages.map((item, index) => <button key={item.id} className={`${index === stageIndex ? 'active' : ''} ${index < stageIndex ? 'passed' : ''}`} onClick={() => setStageIndex(index)} aria-current={index === stageIndex ? 'step' : undefined}><i>{index + 1}</i><span>{item.label}</span></button>)}</div>
    <article className="build-pipeline-stage"><span>STAGE {stageIndex + 1} · {stage.label.toUpperCase()}</span><h2>{stage.detail}</h2><pre><code>{stage.code}</code></pre><p>{stage.note}</p></article>
    <div className="machine-tool-actions build-pipeline-actions"><button onClick={() => setStageIndex((current) => nextBuildStage(current, -1))} disabled={stageIndex === 0}><ArrowLeft size={15} /> Previous</button><button onClick={() => setStageIndex((current) => nextBuildStage(current, 1))} disabled={stageIndex === buildStages.length - 1}>Next stage <ArrowRight size={15} /></button><button onClick={() => setStageIndex(0)}><RotateCcw size={15} /> Start over</button></div>
    <small className="interpreter-help">This teaching sketch uses x86-64 Intel syntax for one representative output. Compilers, options, and object formats can produce different steps and bytes.</small>
  </section>;
}
