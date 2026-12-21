---
title: "BeeryLab • People"
layout: gridlay
excerpt: "BeeryLab: People"
sitemap: false
permalink: /people
---

# People

{% for photo in site.data.photos.items %}
<div class="col-sm-12 clearfix" style="text-align: center; ">
<div style="display: flex; justify-content: center;">
<img class="group-pic" src="{{ site.baseurl }}/images/grouppic/{{ photo.name }}" alt="Group photo"/>
</div>
<i>{{ photo.description }}</i>
</div>
{% endfor %}

{% assign members = site.data.postdocs.items | unshift: site.data.pi | concat: site.data.grad_students.items %}
{% for member in members %}
<div class="row" style="margin-bottom: 10px; padding: 15px 0;">
<div class="col-sm-2" style="display: flex; justify-content: center;">
<div class="image-cropper">
<img class="person-pic" src="{{ site.baseurl }}/images/teampic/{{ member.photo }}" alt="{{ member.name }} photo"/>
</div>
</div>
<div class="col-sm-10" style="display: flex; flex-direction: column;">
<h4 style="margin-top: 0;"><b>{{ member.name }}</b> <i style="font-size: 0.8em; color: #888;">{{ member.info }}</i></h4> 
<p style="margin: 1px 0;">{{ member.description }}</p>
<div style="display: flex; gap: 8px;">
{% if member.website and member.website != "" %}<a href="{{ member.website }}"><i class="mdi mdi-web"></i></a>{% endif %}
{% if member.twitter and member.twitter != "" %}<a href="{{ member.twitter }}"><i class="mdi mdi-twitter"></i></a>{% endif %}
{% if member.linkedin and member.linkedin != "" %}<a href="{{ member.linkedin }}"><i class="mdi mdi-linkedin"></i></a>{% endif %}
{% if member.github and member.github != "" %}<a href="{{ member.github }}"><i class="mdi mdi-github"></i></a>{% endif %}
{% if member.google_scholar and member.google_scholar != "" %}<a href="{{ member.google_scholar }}"><i class="mdi mdi-school"></i></a>{% endif %}
{% if member.youtube and member.youtube != "" %}<a href="{{ member.youtube }}"><i class="mdi mdi-youtube"></i></a>{% endif %}
{% if member.instagram and member.instagram != "" %}<a href="{{ member.instagram }}"><i class="mdi mdi-instagram"></i></a>{% endif %}
</div>
</div>
</div>
{% endfor %}


{% if site.data.msvisit.items.size > 0 %}
<h2 style="padding: 20px 0 10px">Masters & Visiting Students</h2>
<ul class="space-y-2" style="list-style: none; padding: 0;">
{% for member in site.data.msvisit.items %}
  <li style="margin-bottom: 8px;">
    <span style="font-size: 1.1em;">{{ member.name }}</span>
    {% if member.info and member.info != "" %}<br><span style="color: #666; font-size: 0.9em;">{{ member.info }}</span>{% endif %}
  </li>
{% endfor %}
</ul>
{% endif %}


{% if site.data.undergrads.items.size > 0 %}
<h2 style="padding: 20px 0 10px">Undergraduates</h2>
<ul style="list-style: none; padding: 0;">
{% for member in site.data.undergrads.items %}
  <li style="margin-bottom: 8px;">
    <span style="font-size: 1.1em;">{{ member.name }}</span>
    {% if member.info and member.info != "" %}<br><span style="color: #666; font-size: 0.9em;">{{ member.info }}</span>{% endif %}
  </li>
{% endfor %}
</ul>
{% endif %}

---
<h2 style="padding: 20px 0 10px">Lab Alumni</h2>
<ul style="list-style: none; padding: 0;">
{% for member in site.data.alumni.items %}
  <li style="margin-bottom: 8px;">
    {% if member.link and member.link != "" %}
      <a href="{{ member.link | escape }}" style="font-size: 1.1em; color: inherit; text-decoration: underline; text-decoration-color: #bbb; text-underline-offset: 0.15em;">{{ member.name }}</a>
    {% else %}
      <span style="font-size: 1.1em;">{{ member.name }}</span>
    {% endif %}
    <span style="color: #666; font-size: 0.9em;">({{ member.previous }}){% if member.current and member.current != "" %} &rarr; {{ member.current }}{% endif %}</span>
  </li>
{% endfor %}
</ul>
