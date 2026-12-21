---
title: "BeeryLab • Talks and Teaching"
layout: textlay
excerpt: "Talks and Teaching."
sitemap: false
permalink: /talksteaching
---

<div id="talksteaching-page" markdown="0">
<style>
  .badge-pill-custom {
      margin-right: 5px;
      border-radius: 10rem;
      padding: 0.18em 0.6em;
      font-size: 13px;
  }
  .filter-button {
      cursor: pointer;
      color: white;
  }
  .filter-button.active {
      opacity: 1;
  }
  .outreach-item {
      margin-bottom: 18px;
  }
  .outreach-item h4 {
      margin-top: 0;
      margin-bottom: 10px;
  }
  .outreach-item-header {
      margin-bottom: 8px;
  }
  .outreach-meta {
      margin-bottom: 5px;
      color: #555;
  }
  .outreach-date {
      color: #666;
      font-weight: 600;
      margin-left: 4px;
  }
</style>

<h1>Talks and Teaching</h1>

<p>We share our work through invited talks, courses, workshops, and community-centered teaching.</p>

<p><strong>Browse:</strong>
<span class="badge badge-pill badge-pill-custom filter-button" data-filter="talk" style="background-color: #457b9d;">Talks</span>
<span class="badge badge-pill badge-pill-custom filter-button" data-filter="teaching" style="background-color: #2a9d8f;">Teaching &amp; Community Building</span>
</p>

<p><em>{{ site.data.outreach.items.size }} activities listed.</em></p>

<hr>

{% assign activities = site.data.outreach.items | sort: "publish_date" | reverse %}
{% for item in activities %}
<div class="outreach-item well" data-type="{{ item.type }}">
  <div class="outreach-item-header">
    {% if item.type == "talk" %}
    <span class="badge badge-pill badge-pill-custom" style="background-color: #457b9d;">Talk</span>
    <span class="outreach-date">{{ item.publish_date | date: "%d %b %Y" }}</span>
    {% else %}
    <span class="badge badge-pill badge-pill-custom" style="background-color: #2a9d8f;">Teaching &amp; Community Building</span>
    <span class="outreach-date">{{ item.publish_date | date: "%b %Y" }}</span>
    {% endif %}
  </div>
  <h4>{% if item.external and item.external != "" %}<a href="{{ item.external | escape }}">{{ item.title | escape }}</a>{% else %}{{ item.title | escape }}{% endif %}</h4>
  {% if item.speaker and item.speaker != "" %}<p class="outreach-meta"><strong>{% if item.type == "talk" %}Speaker{% else %}Instructor(s){% endif %}:</strong> {{ item.speaker | escape }}</p>{% endif %}
  {% if item.host and item.host != "" %}<p class="outreach-meta"><strong>{% if item.type == "talk" %}Host{% else %}Institution{% endif %}:</strong> {{ item.host | escape }}</p>{% endif %}
</div>
{% endfor %}

<script>
  document.addEventListener("DOMContentLoaded", function() {
    const filterButtons = document.querySelectorAll(".filter-button");
    const outreachItems = document.querySelectorAll(".outreach-item");
    const activeColors = {
      talk: "#1f5f8b",
      teaching: "#1f776c"
    };
    const inactiveColors = {
      talk: "#457b9d",
      teaching: "#2a9d8f"
    };

    function applyFilter() {
      const activeFilters = Array.from(filterButtons)
        .filter(button => button.classList.contains("active"))
        .map(button => button.getAttribute("data-filter"));

      outreachItems.forEach(item => {
        const matches = activeFilters.length === 0 || activeFilters.includes(item.getAttribute("data-type"));
        item.style.display = matches ? "block" : "none";
      });
    }

    filterButtons.forEach(button => {
      button.addEventListener("click", function() {
        const filterValue = this.getAttribute("data-filter");
        const isActive = this.classList.toggle("active");
        this.style.backgroundColor = isActive ? activeColors[filterValue] : inactiveColors[filterValue];
        applyFilter();
      });
    });

    applyFilter();
  });
</script>
</div>
