// Every number here is copied from the outputs in user_retention_analysis.ipynb.
// If you re-run the notebook and something changes, change it here.

// the two links on the page
const LINKEDIN_URL = "https://www.linkedin.com/posts/muhammad-bilal-swe_zerve-datascience-hackathon-share-7444101913475706880-2uu9/";
const REPO_URL = "https://github.com/mi-bilal/zerve-user-retention";
const BASELINE = 5.95; // overall 7-day survival, %

const USERS = { all: 4774, secondSession: 1313, week: 284, month: 107 };

// first 12 hours after signup
const HOURLY = {
  "Active users": [4774, 267, 139, 93, 69, 54, 44, 34, 28, 28, 16, 16],
  "Events": [111224, 17873, 7833, 5053, 2522, 2710, 1724, 990, 1846, 963, 387, 211],
};

// [events in first hour, 7-day survival %, users]
const FIRST_HOUR = [
  ["1-2",     3.9, 2568],
  ["3-10",    7.3, 1353],
  ["11-50",   9.3,  410],
  ["51-200", 11.6,  284],
  ["200+",    8.8,  159],
];

// 7-day survival %: [used the agent, did not]
const AGENT = { anyTime: [8.9, 2.5], firstHour: [5.8, 6.1] };

// [credits left at the warning, 7-day survival %, users]
const CREDITS = [
  [4, 14.1, 213],
  [3, 17.0, 229],
  [2, 22.5, 111],
];

// retention %: [signed up before 1 Nov, from 1 Nov on]
const NOVEMBER = { "7-day": [11.1, 3.0], "30-day": [6.3, 0.3] };

const MODELS = { logistic: 0.666, forest: 0.663, xgboost: 0.594 };
