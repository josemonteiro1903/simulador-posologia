
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceArea,
  ReferenceDot
} from 'recharts';

function ConcentrationChart({
  data,
  effectiveLimit,
  toxicLimit,
  tMax
}) {
  return (
    <div className="chart-container">
      <ResponsiveContainer width="100%" height={320}>
        <LineChart data={data} margin={{ top: 15, right: 20, left: 5, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e9edf2" />

          <XAxis
            dataKey="time"
            type="number"
            domain={[0, 'dataMax']}
            tickFormatter={(value) => `${value}h`}
            label={{
              value: 'Tempo (horas)',
              position: 'insideBottom',
              offset: -2
            }}
          />

          <YAxis
            label={{
              value: 'Concentração',
              angle: -90,
              position: 'insideLeft'
            }}
          />

          <Tooltip
            formatter={(value) => [
              Number(value).toFixed(4),
              'Concentração'
            ]}
            labelFormatter={(value) => `Tempo: ${value} horas`}
          />

          {effectiveLimit != null && toxicLimit != null && (
            <ReferenceArea
              y1={effectiveLimit}
              y2={toxicLimit}
              fill="#16a36a"
              fillOpacity={0.10}
              strokeOpacity={0}
            />
          )}

          {effectiveLimit != null && (
            <ReferenceArea
              y1={effectiveLimit}
              y2={effectiveLimit}
              stroke="#16a36a"
              strokeDasharray="5 5"
            />
          )}

          {toxicLimit != null && (
            <ReferenceArea
              y1={toxicLimit}
              y2={toxicLimit}
              stroke="#e05252"
              strokeDasharray="5 5"
            />
          )}

          <Line
            type="monotone"
            dataKey="concentration"
            stroke="#2589cf"
            strokeWidth={3}
            dot={false}
            activeDot={{ r: 5 }}
            name="Concentração"
          />

          {tMax != null && (
            <ReferenceDot
              x={tMax}
              y={data.reduce(
                (closest, point) =>
                  Math.abs(point.time - tMax) <
                  Math.abs(closest.time - tMax)
                    ? point
                    : closest,
                data[0] || { time: 0, concentration: 0 }
              ).concentration}
              r={5}
              fill="#2589cf"
              stroke="#fff"
              strokeWidth={2}
              label={{ value: 'Cmax', position: 'top' }}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default ConcentrationChart;
