const { fetchDepots, fetchVehicles, scheduleVehicles } = require("./scheduler");
const logger = require("../middleware/logger");

const TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiJwb29qYS5hZ3Jhd2FsMjAyNUB2aXRzdHVkZW50LmFjLmluIiwiZXhwIjoxNzc4OTMxNDMwLCJpYXQiOjE3Nzg5MzA1MzAsImlzcyI6IkFmZm9yZCBNZWRpY2FsIFRlY2hub2xvZ2llcyBQcml2YXRlIExpbWl0ZWQiLCJqdGkiOiI2YTRhNzU1MC04MzkxLTQyZTUtOWY1NC05MzRlYzUzNzE2YjUiLCJsb2NhbGUiOiJlbi1JTiIsIm5hbWUiOiJwb29qYSBhZ3Jhd2FsIiwic3ViIjoiOTYzMDQxNzgtOWRmNi00NGI3LWEwZTAtMTRiNWJjYmFlYzJiIn0sImVtYWlsIjoicG9vamEuYWdyYXdhbDIwMjVAdml0c3R1ZGVudC5hYy5pbiIsIm5hbWUiOiJwb29qYSBhZ3Jhd2FsIiwicm9sbE5vIjoiMjVtY3MxMDEzIiwiYWNjZXNzQ29kZSI6IlNmRnVXZyIsImNsaWVudElEIjoiOTYzMDQxNzgtOWRmNi00NGI3LWEwZTAtMTRiNWJjYmFlYzJiIiwiY2xpZW50U2VjcmV0IjoieGhhQWJ5d0ZiU1VjZnNkbiJ9.7ERvZBDG1RpVlbkD-Vfp78mQj38iZu-lkmy2RNFUMYU";

async function main() {
  logger.info("Vehicle Maintenance Scheduler started");

  const depots = await fetchDepots(TOKEN);
  const vehicles = await fetchVehicles(TOKEN);

  for (const depot of depots) {
    logger.info(`Processing depot ID: ${depot.ID}`);
    const result = scheduleVehicles(vehicles, depot.MechanicHours);
    console.log(`\nDepot ${depot.ID} | Budget: ${depot.MechanicHours}h`);
    console.log(`Tasks Selected: ${result.selected.length}`);
    console.log(`Total Impact: ${result.totalImpact}`);
    console.log(`Hours Used: ${result.totalTime}`);
    result.selected.forEach(t => {
      console.log(`  - Task ${t.TaskID} | Duration: ${t.Duration}h | Impact: ${t.Impact}`);
    });
  }
}

main().catch(err => logger.error("Fatal error: " + err.message));