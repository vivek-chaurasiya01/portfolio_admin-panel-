import React from 'react';
import HighchartsImport from 'highcharts';
import HighchartsReactImport from 'highcharts-react-official';

// Unwrap Vite/Rolldown CJS-UMD interop objects safely
const Highcharts =
  HighchartsImport?.chart
    ? HighchartsImport
    : HighchartsImport?.default || HighchartsImport;

const HighchartsReact =
  typeof HighchartsReactImport === 'function' || HighchartsReactImport?.$$typeof
    ? HighchartsReactImport
    : HighchartsReactImport?.default?.$$typeof || typeof HighchartsReactImport?.default === 'function'
    ? HighchartsReactImport.default
    : HighchartsReactImport?.HighchartsReact || HighchartsReactImport;

const DEFAULT_COLORS = ['#059669', '#0284c7', '#7c3aed', '#d97706', '#e11d48', '#0f766e'];

export default function HighchartBox({ title, subtitle, options = {}, height = 300, rightSlot = null }) {
  const mergedOptions = {
    ...options,
    colors: options.colors || DEFAULT_COLORS,
    credits: { enabled: false },
    chart: {
      backgroundColor: '#ffffff',
      plotBackgroundColor: '#ffffff',
      height,
      style: {
        fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
      },
      ...options.chart,
    },
    title: {
      text: undefined,
      ...options.title,
    },
    xAxis: options.xAxis
      ? {
          lineColor: '#e2e8f0',
          tickColor: '#e2e8f0',
          labels: {
            style: { color: '#475569', fontSize: '11px', fontWeight: '500' },
            ...options.xAxis.labels,
          },
          ...options.xAxis,
        }
      : undefined,
    yAxis: options.yAxis
      ? {
          gridLineColor: '#f1f5f9',
          title: {
            style: { color: '#475569', fontSize: '11px', fontWeight: '600' },
            ...options.yAxis.title,
          },
          labels: {
            style: { color: '#475569', fontSize: '11px' },
            ...options.yAxis.labels,
          },
          ...options.yAxis,
        }
      : undefined,
    tooltip: {
      backgroundColor: '#0f172a',
      borderColor: '#059669',
      borderRadius: 5,
      style: { color: '#f8fafc', fontSize: '12px' },
      ...options.tooltip,
    },
    legend: {
      itemStyle: {
        color: '#334155',
        fontWeight: '600',
        fontSize: '12px',
      },
      itemHoverStyle: {
        color: '#059669',
      },
      ...options.legend,
    },
  };

  return (
    <div className="bg-white rounded-[5px] border border-slate-200/90 shadow-xs p-5 flex flex-col">
      {(title || rightSlot) && (
        <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
          <div>
            {title && <h3 className="text-base sm:text-lg font-bold text-slate-900">{title}</h3>}
            {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
          {rightSlot}
        </div>
      )}
      <div className="w-full min-w-0">
        <HighchartsReact highcharts={Highcharts} options={mergedOptions} />
      </div>
    </div>
  );
}
