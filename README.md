<img src="assets/hackathon.png" alt="Zerve.ai Analytics Hackathon 2026, powered by HackerEarth" width="100%">

# The 94% problem

My entry for the Zerve.ai Analytics Hackathon 2026, by Muhammad Bilal. 94% of Zerve users are gone within 7 days, so I looked for what the other 6% did differently.

<p>
  <a href="https://mi-bilal.github.io/zerve-user-retention/"><img src="https://img.shields.io/badge/Live_site-FFD400?style=for-the-badge" alt="Live site"></a>
  <a href="user_retention_analysis.ipynb"><img src="https://img.shields.io/badge/Notebook-333336?style=for-the-badge&logo=jupyter&logoColor=white" alt="Notebook"></a>
  <a href="https://colab.research.google.com/github/mi-bilal/zerve-user-retention/blob/main/user_retention_analysis.ipynb"><img src="https://img.shields.io/badge/Open_in_Colab-333336?style=for-the-badge&logo=googlecolab&logoColor=white" alt="Open in Colab"></a>
  <a href="https://www.linkedin.com/posts/muhammad-bilal-swe_zerve-datascience-hackathon-share-7444101913475706880-2uu9/"><img src="https://img.shields.io/badge/LinkedIn_post-0A66C2?style=for-the-badge" alt="LinkedIn post"></a>
</p>

## What I found

- **First hour:** 3.9% of users with 1 or 2 events stayed 7 days, against 11.6% with 51 to 200.
- **Agent:** its users stayed more often (8.9% vs 2.5%), but not when only first-hour use counts (5.8% vs 6.1%).
- **Credits:** users who got low-credit warnings stayed more often (14.1% to 22.5%, average 5.95%).
- **Models:** the first hour predicts staying only modestly (best AUC 0.666).

These are patterns, not proof of cause. What I'd test next is a guided first run for half of new signups.

## Data

409,287 events from 4,774 users, September to December 2025. "Stayed 7 days" means a user's last event came at least 7 days after their first.

The data file [`user_retention.parquet`](user_retention.parquet) was given to hackathon participants and is included here.

## Run it

In Colab, download the data file from this repo, upload it in the folder panel, then Runtime, Run all.

Locally, the data comes with the clone:

```bash
git clone https://github.com/mi-bilal/zerve-user-retention.git
cd zerve-user-retention
pip install -r requirements.txt
jupyter notebook user_retention_analysis.ipynb
```

## License

[MIT](LICENSE) for my code and writing. The data, hackathon banner, fonts and icons are not covered by it.
