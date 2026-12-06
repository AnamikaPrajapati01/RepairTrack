const Repair = require("../models/Repair");

const ISSUE_CATEGORIES = [
  "Screen Problem",
  "Battery Problem",
  "Keyboard Problem",
  "Charging Problem",
  "Software Problem",
  "Operating System Problem",
  "Hardware Problem",
  "Other",
];

const MINIMUM_SIMILAR_REPAIRS = 5;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

const startOfDay = (value) => {
  const date = new Date(value);
  date.setHours(0, 0, 0, 0);
  return date;
};

const calendarDaysBetween = (startDate, endDate) => {
  if (!startDate || !endDate) return null;

  const start = startOfDay(startDate);
  const end = startOfDay(endDate);
  const diff = Math.round((end.getTime() - start.getTime()) / MS_PER_DAY);

  if (Number.isNaN(diff) || diff < 0) return null;
  return diff;
};

const addCalendarDays = (startDate, days) => {
  const date = startOfDay(startDate);
  date.setDate(date.getDate() + Number(days));
  return date;
};

const median = (values) => {
  if (!Array.isArray(values) || values.length === 0) return null;

  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);

  if (sorted.length % 2 === 0) {
    return (sorted[middle - 1] + sorted[middle]) / 2;
  }

  return sorted[middle];
};

const isValidIssueCategory = (category) =>
  ISSUE_CATEGORIES.includes(String(category || "").trim());

/**
 * Build a median-based duration estimate from completed, non-archived repairs
 * in the same issue category. Does not expose individual customer records.
 */
const buildCategoryEstimate = async (
  issueCategory,
  { excludeRepairId = null, fromDate = new Date() } = {}
) => {
  const category = String(issueCategory || "").trim();

  if (!isValidIssueCategory(category)) {
    return {
      issueCategory: category,
      sampleCount: 0,
      minimumRequired: MINIMUM_SIMILAR_REPAIRS,
      canEstimate: false,
      estimatedDurationDays: null,
      estimatedCompletionDate: null,
      estimationSource: null,
      message: "Select a valid issue category.",
    };
  }

  const filter = {
    issueCategory: category,
    repairStatus: "Completed",
    isDeleted: false,
    $or: [
      { actualCompletionDate: { $ne: null } },
      { completedAt: { $ne: null } },
    ],
  };

  if (excludeRepairId) {
    filter._id = { $ne: excludeRepairId };
  }

  const completedRepairs = await Repair.find(filter)
    .select("receivedAt createdAt actualCompletionDate completedAt")
    .lean();

  const durations = [];

  for (const repair of completedRepairs) {
    const start = repair.receivedAt || repair.createdAt;
    const end = repair.actualCompletionDate || repair.completedAt;
    const days = calendarDaysBetween(start, end);

    if (days !== null) {
      durations.push(days);
    }
  }

  const sampleCount = durations.length;
  const canEstimate = sampleCount >= MINIMUM_SIMILAR_REPAIRS;
  const estimatedDurationDays = canEstimate ? median(durations) : null;
  const estimatedCompletionDate =
    canEstimate && estimatedDurationDays !== null
      ? addCalendarDays(fromDate, estimatedDurationDays)
      : null;

  return {
    issueCategory: category,
    sampleCount,
    minimumRequired: MINIMUM_SIMILAR_REPAIRS,
    canEstimate,
    estimatedDurationDays,
    estimatedCompletionDate,
    estimationSource: canEstimate ? "automatic" : null,
    message: canEstimate
      ? `Automatic estimate from ${sampleCount} similar completed repairs.`
      : `Need at least ${MINIMUM_SIMILAR_REPAIRS} similar completed repairs for automatic estimation (${sampleCount} found). Enter a manual estimate.`,
  };
};

module.exports = {
  ISSUE_CATEGORIES,
  MINIMUM_SIMILAR_REPAIRS,
  calendarDaysBetween,
  addCalendarDays,
  median,
  isValidIssueCategory,
  buildCategoryEstimate,
};
