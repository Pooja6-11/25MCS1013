const axios = require("axios");
const { createLogger, transports, format } = require("winston");

const logger = createLogger({
  format: format.combine(format.timestamp(), format.simple()),
  transports: [new transports.Console()]
});

const DEPOT_URL = "http://4.224.186.213/evaluation-service/depots";
const VEHICLE_URL = "http://4.224.186.213/evaluation-service/vehicles";

async function fetchDepots(token) {
  logger.info("Fetching depots from API");
  const res = await axios.get(DEPOT_URL, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return res.data.depots;
}

async function fetchVehicles(token) {
  logger.info("Fetching vehicles from API");
  const res = await axios.get(VEHICLE_URL, {
    headers: { Authorization: `Bearer ${token}` }
  });
  return res.data.vehicles;
}

function scheduleVehicles(tasks, mechanicHours) {
  logger.info(`Scheduling ${tasks.length} tasks within ${mechanicHours} mechanic-hours`);

  const sorted = [...tasks].sort((a, b) => {
    const ratioA = a.Impact / a.Duration;
    const ratioB = b.Impact / b.Duration;
    return ratioB - ratioA;
  });

  let totalTime = 0;
  let totalImpact = 0;
  const selected = [];

  for (const task of sorted) {
    if (totalTime + task.Duration <= mechanicHours) {
      selected.push(task);
      totalTime += task.Duration;
      totalImpact += task.Impact;
    }
  }

  logger.info(`Selected ${selected.length} tasks | Total Impact: ${totalImpact} | Hours used: ${totalTime}`);
  return { selected, totalTime, totalImpact };
}

module.exports = { fetchDepots, fetchVehicles, scheduleVehicles };