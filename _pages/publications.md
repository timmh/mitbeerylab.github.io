---
title: "BeeryLab • Publications"
layout: publications
excerpt: "Publications."
sitemap: false
permalink: /publications
---
<!-- Custom CSS -->
<style>
  .hanging-indent {
    margin-left: 20px;
    text-indent: -20px;
  }
  .btn-xs {
    padding: 2px 5px;
    font-size: 9px;
    line-height: 1.5;
    border-radius: 3px;
    border: none;
    box-shadow: none;
    background-color: #0059b3; /* Bootstrap primary color */
    color: white;
  }
  .btn-xs:hover, .btn-xs:focus, .btn-xs:active {
    background-color: #011f4b; /* Darker shade of primary color */
    box-shadow: none;
  }
</style>

<!-- START OF PAGE -->
# Publications

See [Google Scholar]({{ site.data.pi.google_scholar }}&view_op=list_works&sortby=pubdate) for the full list and [Projects]({{ site.baseurl }}/projects) for details on work led by the lab.

---

<!-- Display all publications -->
{% assign papers = site.publications | sort: "year" | reverse %}
{% for pub in papers %}
{% if pub.hide %}{% continue %}{% endif %}
<!-- Citations -->
<div class="publication-item">
  {% include citation.html %}
  {% if pub.preprint_url and pub.preprint_url != "" %}
  <p style="margin-left: 20px; margin-top: -11px">
    <a href="{{ pub.preprint_url | escape }}" class="btn btn-xs btn-primary">Preprint</a>
  </p>
  {% endif %}
</div>
{% endfor %}
