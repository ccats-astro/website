---
order: 4
---

# Data access

This website is built from the catalogue file `clusters.parquet`. When the site is built, that file is converted to [clusters.json](/data/clusters.json), and the search on the [home page](/) reads this copy in your browser. The search does not send anything to a server; it runs entirely on your own computer.

`clusters.json` holds one object per entry, with every column of `clusters.parquet` unchanged and at full precision. It adds two fields of its own: `id`, the last part of the entry's web address, and `label`, the name shown for the entry, with underscores rendered as spaces. The file also records the day on which it was generated.

<!--
To be written by the catalogue's authors:

- where the complete catalogue can be downloaded, including the member stars
- under which licence the data can be reused
- which publication to cite
-->
