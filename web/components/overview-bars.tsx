"use client";

import { useEffect, useState } from "react";
import { ArrowRight, FileText, Play } from "lucide-react";
import type { Language } from "../lib/i18n";
import type { BenchmarkInfo, Catalog } from "../lib/results";
import { benchmarkHref, trackHref, trackOverview } from "../lib/overview";
import { ScoreRadar } from "./score-radar";
import { comparison, rate, sharedAxes } from "../lib/comparison";
import { methodColor } from "./method-selector";
import ChartSwitch, { type ChartView } from "./chart-switch";
import EvidenceNote from "./evidence-note";
import {TimingSummary} from "./timing";
import type {ReportReference} from "../lib/overview";
import ExampleDialog from "./example-dialog";

type Local = { language: Language; t: (text: string) => string };
export function SampleButtons({ bench, language, t }: Local & { bench: BenchmarkInfo }) {
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const zh = language === "zh";
  if (bench.id==="osworld" && !bench.sample) return <span className="sample-buttons"><a className="case-link" href={`/studies/osworld-v21/${language}/ubuntu-044.html`}
    title={zh?"第 044 题":"Task 044"} aria-label={zh?"看例题 · OSWorld 第 044 题":"View task · OSWorld 044"}><FileText size={13} aria-hidden="true"/><span>{zh?"看例题":"View task"}</span></a></span>;
  if (bench.id==="macarena" && !bench.sample) return <span className="sample-buttons"><a className="case-link" href={`/studies/macarena/${language}/tasks.html`}
    title={zh?"逐题对比":"Task explorer"} aria-label={zh?"看例题 · MacArena":"View tasks · MacArena"}><FileText size={13} aria-hidden="true"/><span>{zh?"看例题":"View tasks"}</span></a></span>;
  if (!bench.sample) return null;
  const label = zh ? "视频示例" : "Video example";
  return (
    <>
      <span className="sample-buttons">
        <button
          title={t(bench.name)}
          aria-label={`${label} · ${t(bench.name)}`}
          data-sample="example"
          disabled={!ready}
          aria-haspopup="dialog"
          onClick={() => setOpen(true)}
        >
          <Play size={13} fill="currentColor" />
          <span>{label}</span>
        </button>
      </span>
      {open && (
        <ExampleDialog
          title={bench.name}
          description={bench.description}
          benchmarks={[bench]}
          onClose={() => setOpen(false)}
          t={t}
          language={language}
        />
      )}
    </>
  );
}

export function OverviewBars({
  catalog, snapshots,
  language,
  t,
}: Local & { catalog: Catalog; snapshots: ReportReference[] }) {
  const zh = language === "zh";
  const [showTimes,setShowTimes] = useState(false);
  const times = new Map(snapshots.flatMap(s=>s.benchmarks.map(b=>[b.id,s.performance] as const)));
  const groups = trackOverview(catalog);
  const benchmarks = groups.flatMap(group => group.benchmarks);
  const {ranked, eligible, initial} = comparison(benchmarks);
  const colors = Object.fromEntries(ranked.map(({id}, i) => [id, methodColor(i,id)]));
  const [series, setSeries] = useState(initial);
  const [columns, setColumns] = useState(() => ranked.slice(0,5).map(row => row.id));
  const products = new Map(ranked.filter(row => columns.includes(row.id)).map(row => [row.id, row.name]));
  function choices(items: typeof ranked, selected: string[], change: (ids:string[])=>void) {
    return items.map(({id,name}) => <label key={id} style={{color: colors[id]}}>
      <input type="checkbox" checked={selected.includes(id)} disabled={selected.length===1 && selected.includes(id)}
        onChange={e => change(e.target.checked ? [...selected,id] : selected.filter(key=>key!==id))} />
      {name}
    </label>);
  }
  const audioStudy = benchmarks.find(b => b.overview?.some(row => row.detected !== undefined));
  const playback = audioStudy?.overview;
  const freefall = playback?.find(row => row.id === "freefall" || row.id === "lex-freefall");
  const silent = playback?.filter(row => row.detected === 0) ?? [];
  const axes = sharedAxes(benchmarks, series);
  const [view, setView] = useState<ChartView>("radar");
  const canRadar = eligible.length > 0;
  const radar = canRadar && view === "radar";
  return (
    <section className="score-overview" aria-labelledby="overview-title">
      <div className="score-heading">
        <h2 id="overview-title" tabIndex={-1}>{zh ? "评测总览" : "Benchmark overview"}</h2>
        <div className="score-controls">
          <label className="show-times"><input type="checkbox" checked={showTimes} onChange={e=>setShowTimes(e.target.checked)}/>{zh?"显示用时":"Show times"}</label>
          <ChartSwitch view={radar ? "radar" : "bars"} canRadar={canRadar} t={t} onChange={setView} />
        </div>
      </div>
      <p>{zh
        ? "OSWorld 显示平均得分，其他项目显示通过率。下划线标出所选产品中的最高分。"
        : "OSWorld shows mean scores. Other rows show pass rates. Underlines mark the leader among selected products."}</p>
      {showTimes && <p role="note">{zh
        ? "用时取中位数，单位为秒。各项目的计时起点不同，有的还包含提前停下的任务，所以用时短不一定代表更快。"
        : "Times are medians in seconds. Benchmarks start the clock at different points, and some include runs that stopped early, so a shorter time doesn’t always mean a faster agent."}</p>}
      <div className={radar ? "overview-radar" : undefined}>
        {radar && <div className="overview-chart">
          <fieldset className="comparison-options">
            <legend className="sr-only">{zh?"雷达图产品":"Radar products"}</legend>
            {choices(eligible, series, setSeries)}
          </fieldset>
          {axes.length >= 3 && <ScoreRadar axes={axes} products={series} colors={colors} t={t} />}
          <p role="status">{axes.length < 3
            ? (zh?"共同项目不足三项，请调整选择。":"Choose products with at least three shared scores.")
            : (zh ? `共同项目 ${axes.length} 项。至少有三项成绩才能入图，停声测试除外。`
              : `${axes.length} shared benchmarks. Products need at least three scores, excluding speech stops.`)}</p>
        </div>}
        <div className="comparison-table">
          <details className="column-picker">
            <summary>{zh?`选择表格列（${columns.length}/${ranked.length}）`:`Table columns (${columns.length}/${ranked.length})`}</summary>
            <fieldset className="comparison-options">
              <legend className="sr-only">{zh?"表格产品":"Table products"}</legend>
              {choices(ranked, columns, setColumns)}
            </fieldset>
          </details>
          <div className="score-scroll" role="region" aria-labelledby="overview-title" tabIndex={0}>
        <table className="score-table" aria-labelledby="overview-title">
          <thead>
            <tr>
              <th scope="col">{zh ? "评测项目" : "Benchmark"}</th>
              {Array.from(products, ([id, name]) => (
                <th scope="col" key={id} data-product={id}>
                  <span className="score-dot" style={{background:colors[id]}} />{name}
                </th>
              ))}
              <th scope="col"><span className="sr-only">{zh ? "示例" : "Example"}</span></th>
            </tr>
          </thead>
          {groups.map(group => (
            <tbody className="score-group" key={group.id}>
              <tr><th scope="rowgroup" colSpan={products.size + 2}><a href={group.overview ? trackHref(group.id) : benchmarkHref(group.benchmarks[0].id)}>{t(group.name)} <ArrowRight size={14} aria-hidden="true" /></a></th></tr>
              {group.benchmarks.map(bench => (
                <tr className="score-row" key={bench.id} data-benchmark={bench.id}>
                  <th scope="row">
                    <a href={benchmarkHref(bench.id)} title={bench.criterion?.[language]}>
                      {t(bench.name).replace(/\s*·\s*\d+\/\d+$/, "")} <ArrowRight size={14} aria-hidden="true" />
                    </a>
                    <p>{bench.overview?.[0]?.total && <span className="case-count">{zh ? `${bench.overview[0].total} 个用例` : `${bench.overview[0].total} cases`}</span>}</p>
                  </th>
                  {Array.from(products.keys(), id => {
                    const value = rate(bench, id);
                    const pct = value === null ? null : value * 100;
                    const audio = bench.overview?.some(row => row.detected !== undefined);
                    const result = bench.overview?.find(row => row.id === id);
                    const peers = [...products.keys()].filter(other => other !== id)
                      .map(other => rate(bench, other)).filter(peer => peer !== null);
                    const leads = !audio && value !== null && peers.length > 0 && peers.every(peer => value > peer);
                    return (
                      <td key={id} data-product={id} className="score-line" data-leading={leads || undefined}
                          aria-label={leads && pct !== null ? (zh ? "领先 " : "Highest ") + pct.toFixed(1) + "%" : undefined}>
                        {pct === null ? (
                          <span className="score-na">{result?.detected === 0 ? <>
                            {zh ? "不适用" : <><span className="stop-label">Not applicable</span><abbr className="stop-short" title="Not applicable">N/A</abbr></>}
                            <small>{zh ? "发声" : "Voice"} {result.detected}/{result.total}</small>
                          </> : audio && result?.detected !== undefined ? (zh ? "插话时无重叠" : "No overlap")
                            : (zh ? "暂无数据" : "No data")}</span>
                        ) : (
                          <>
                            <b>{pct.toFixed(1)}%</b>
                            {!radar && !audio && <span className="score-track">
                              <span style={{ width: pct + "%", background:colors[id] }} />
                            </span>}
                          </>
                        )}
                        {showTimes && <TimingSummary data={times.get(bench.id)} product={id} t={t} median={false}/>}
                      </td>
                    );
                  })}
                  <td><SampleButtons bench={bench} t={t} language={language} /></td>
                </tr>
              ))}
            </tbody>
          ))}
        </table>
          </div>
        </div>
      </div>
      {silent.filter(row=>columns.includes(row.id)).map(row => <details key={row.id} className="speech-check audio-context">
        <summary>{zh ? `为什么停声评测不适用于 ${row.name}？` : `Why is the speech stop test not applicable to ${row.name}?`}</summary>
        <p>{zh
          ? `在本次测试模式下，${row.name} 在 ${row.total} 次测试中都没有发声。没有语音可打断，就无法计算停声率和停声时间。用户改口后它能否调整操作，另行评分。`
          : `In the mode we tested, we detected no voice output from ${row.name} in any of the ${row.total} clips. Without speech to interrupt, we can’t measure a stop rate or a stop time. We score changes in the agent’s actions separately.`}</p>
        {freefall && columns.includes(freefall.id) && freefall.count !== null && freefall.detected !== undefined && <p>{zh
          ? `${freefall.name} 有 ${freefall.detected} 条录音检出声音。上表的停声率按全部 ${freefall.total} 条计算，其中 ${freefall.count} 条确认停声。`
          : `We detected ${freefall.name} audio in ${freefall.detected} clips. The stop rate above counts ${freefall.count} verified stops across all ${freefall.total} clips.`}</p>}
      </details>)}
      {benchmarks.map(bench => bench.observation && <EvidenceNote key={bench.id} lines={bench.observation[language]} />)}
    </section>
  );
}
