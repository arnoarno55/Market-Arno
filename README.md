# Market Cycles
Static application for arnaudjoakim.com/market. It does not embed, store, upload or fetch market datasets. Users open a local JSON export; raw workbooks and exports are excluded from Git. Only files in site/ are deployable. No external scripts, server dependencies, trackers or database.

## Release / rollback
Build the deployment from a tagged commit's site/ directory. Back up any existing InMotion market directory first. Publish only those static site files to the market subdirectory of the correct domain root; leave the domain homepage and all other apps alone. Verify HTTPS and that no workbook, JSON export or private archive is publicly served. Run the smoke checks, then publish the version tag. To roll back, redeploy site/ from the previous verified tag. Never label a tag as production until verified at the live address.
