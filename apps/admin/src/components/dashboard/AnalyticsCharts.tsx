import type { AnalyticsData } from "../../api/dashboard";

interface AnalyticsChartsProps {
  analytics: AnalyticsData;
}

function AnalyticsCharts({
  analytics,
}: AnalyticsChartsProps) {
  const maxCategoryCount = Math.max(
    ...analytics.categoryStats.map(
      (item) => item.count
    ),
    1
  );

  const maxStatusCount = Math.max(
    ...analytics.statusStats.map(
      (item) => item.count
    ),
    1
  );

  return (
    <div className="analytics-grid">

      {/* Category Chart */}

      <section className="dashboard-section">
        <h3>Emergencies by Category</h3>

        <div className="chart-list">
          {analytics.categoryStats.map((item) => (
            <div
              className="chart-row"
              key={item._id}
            >
              <div className="chart-label">
                <span>
                  {item._id}
                </span>

                <strong>
                  {item.count}
                </strong>
              </div>

              <div className="chart-track">
                <div
                  className="chart-bar"
                  style={{
                    width: `${
                      (item.count /
                        maxCategoryCount) *
                      100
                    }%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Status Chart */}

      <section className="dashboard-section">
        <h3>Emergency Status</h3>

        <div className="chart-list">
          {analytics.statusStats.map((item) => (
            <div
              className="chart-row"
              key={item._id}
            >
              <div className="chart-label">
                <span>
                  {item._id.replace(
                    "_",
                    " "
                  )}
                </span>

                <strong>
                  {item.count}
                </strong>
              </div>

              <div className="chart-track">
                <div
                  className="chart-bar"
                  style={{
                    width: `${
                      (item.count /
                        maxStatusCount) *
                      100
                    }%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="dashboard-section">
        <h3>Monthly Emergencies</h3>

        <div className="monthly-chart">
          {analytics.monthlyEmergencies.map((item) => (
            <div
              className="monthly-item"
              key={`${item._id.year}-${item._id.month}`}
            >
              <div className="monthly-bar-container">
                <div
                  className="monthly-bar"
                  style={{
                    height: `${
                      Math.max(item.count * 20, 20)
                    }px`,
                  }}
                />
              </div>

              <strong>
                {item.count}
              </strong>

              <span>
                {item._id.month}/{item._id.year}
              </span>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}

export default AnalyticsCharts;