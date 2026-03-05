import React, { useMemo } from 'react';
import Chart from 'react-apexcharts';

export function RevenueChart({ revenueData = [] }) {
  const chartConfig = useMemo(() => {
    if (!revenueData || revenueData.length === 0) {
      return null;
    }

    const categories = revenueData.map(item => item.month);
    const series = revenueData.map(item => item.amount);

    return {
      options: {
        chart: {
          type: 'area',
          stacked: false,
          toolbar: {
            show: false,
          },
          sparkline: {
            enabled: false,
          },
          animations: {
            enabled: true,
            easing: 'easeinout',
            speed: 800,
            animateGradually: {
              enabled: true,
              delay: 150,
            },
            dynamicAnimation: {
              enabled: true,
              speed: 150,
            },
          },
        },
        colors: ['#10b981'],
        fill: {
          type: 'gradient',
          gradient: {
            shadeIntensity: 1,
            opacityFrom: 0.45,
            opacityTo: 0.05,
            stops: [20, 100, 100, 100],
            colorStops: [
              {
                offset: 0,
                color: '#10b981',
                opacity: 0.5,
              },
              {
                offset: 100,
                color: '#10b981',
                opacity: 0.05,
              },
            ],
          },
        },
        stroke: {
          curve: 'smooth',
          width: 3,
          lineCap: 'round',
        },
        xaxis: {
          categories: categories,
          labels: {
            style: {
              colors: '#64748b',
              fontSize: '12px',
              fontWeight: 600,
            },
          },
          axisBorder: {
            show: false,
          },
          axisTicks: {
            show: false,
          },
        },
        yaxis: {
          title: {
            text: 'Revenue (₹)',
            style: {
              color: '#64748b',
              fontSize: '12px',
              fontWeight: 600,
            },
          },
          labels: {
            style: {
              colors: '#64748b',
              fontSize: '12px',
              fontWeight: 600,
            },
            formatter: (value) => {
              if (value >= 100000) {
                return '₹' + (value / 100000).toFixed(1) + 'L';
              } else if (value >= 1000) {
                return '₹' + (value / 1000).toFixed(0) + 'K';
              }
              return '₹' + value;
            },
          },
        },
        grid: {
          borderColor: '#e2e8f0',
          strokeDashArray: 4,
          padding: {
            left: 0,
            right: 0,
          },
        },
        tooltip: {
          enabled: true,
          theme: 'light',
          style: {
            fontSize: '12px',
            fontFamily: 'inherit',
          },
          y: {
            formatter: (value) => {
              return '₹' + value.toLocaleString('en-IN', { maximumFractionDigits: 0 });
            },
          },
          marker: {
            show: true,
          },
        },
        dataLabels: {
          enabled: false,
        },
        responsive: [
          {
            breakpoint: 1024,
            options: {
              chart: {
                height: 300,
              },
            },
          },
          {
            breakpoint: 640,
            options: {
              chart: {
                height: 250,
              },
              xaxis: {
                labels: {
                  style: {
                    fontSize: '10px',
                  },
                },
              },
              yaxis: {
                labels: {
                  style: {
                    fontSize: '10px',
                  },
                },
              },
            },
          },
        ],
      },
      series: [
        {
          name: 'Revenue',
          data: series,
        },
      ],
    };
  }, [revenueData]);

  if (!chartConfig) {
    return (
      <div className="w-full h-96 flex items-center justify-center bg-white rounded-2xl border border-slate-100 shadow-lg">
        <div className="text-center">
          <div className="text-slate-300 text-6xl mb-4">📊</div>
          <p className="text-slate-400 font-semibold text-lg">No revenue data available</p>
          <p className="text-slate-300 text-sm mt-2">Data will appear here once transactions are recorded</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-white rounded-2xl border border-slate-100 shadow-lg p-6 md:p-8">
      <h2 className="text-xl font-bold text-slate-900 mb-6 tracking-tight">Revenue Trend</h2>
      <Chart
        options={chartConfig.options}
        series={chartConfig.series}
        type="area"
        height={384}
      />
    </div>
  );
}
