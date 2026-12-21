---
title: "BeeryLab • People"
layout: gridlay
excerpt: "BeeryLab: People"
sitemap: false
permalink: /people_together
---

# People

<!-- TODO: change to album view once we have >1 photo -->
{% for photo in site.data.photos.items %}
<div class="col-sm-12 clearfix" style="text-align: center; ">
<div style="display: flex; justify-content: center;">
<img class="group-pic" src="{{ site.baseurl }}/images/grouppic/{{ photo.name }}" alt="Group photo"/>
</div>
<i>{{ photo.description }}</i>
</div>
{% assign number_printed = forloop.index | modulo: 2 %}
{% if number_printed == 0 %}
</div>
<div class="row">
{% endif %}
{% endfor %}

<div class="row">
{% assign counter = 1 %}

<!-- Principal Investigator -->
<div class="col-sm-4 clearfix" style="text-align: center; ">
<div style="display: flex; justify-content: center;">
<div class="image-cropper">
<img class="person-pic" src="{{ site.baseurl }}/images/teampic/{{ site.data.pi.photo }}" alt="{{ site.data.pi.name }} photo"/>
</div>
</div>
<h4><b>{{ site.data.pi.name }}</b></h4>
<i>{{ site.data.pi.info }}</i> <br>
<div style="display: flex; justify-content: center; gap: 8px;">
<a href="{{ site.data.pi.website }}"><i class="mdi mdi-web"></i></a>
<a href="{{ site.data.pi.twitter }}"><i class="mdi mdi-twitter"></i></a>
<a href="{{ site.data.pi.google_scholar }}"><i class="mdi mdi-school"></i></a>
</div>
<p>{{ site.data.pi.description }}</p>
</div>
{% assign number_printed = counter | modulo: 3 %}
{% if number_printed == 0 %}
</div>
<div class="row">
{% endif %}

<!-- Post-docs -->
{% for member in site.data.postdocs.items %}
{% assign counter = counter | plus: 1 %}
<div class="col-sm-4 clearfix" style="text-align: center; ">
<div style="display: flex; justify-content: center;">
<div class="image-cropper">
<img class="person-pic" src="{{ site.baseurl }}/images/teampic/{{ member.photo }}" alt="{{ member.name }} photo"/>
</div>
</div>
<h4><b>{{ member.name }}</b></h4>
<i>{{ member.info }} <br> </i>
<div style="display: flex; justify-content: center; gap: 8px;">
{% if member.website and member.website != "" %}<a href="{{ member.website }}"><i class="mdi mdi-web"></i></a>{% endif %}
{% if member.twitter and member.twitter != "" %}<a href="{{ member.twitter }}"><i class="mdi mdi-twitter"></i></a>{% endif %}
{% if member.linkedin and member.linkedin != "" %}<a href="{{ member.linkedin }}"><i class="mdi mdi-linkedin"></i></a>{% endif %}
{% if member.github and member.github != "" %}<a href="{{ member.github }}"><i class="mdi mdi-github"></i></a>{% endif %}
{% if member.google_scholar and member.google_scholar != "" %}<a href="{{ member.google_scholar }}"><i class="mdi mdi-school"></i></a>{% endif %}
{% if member.youtube and member.youtube != "" %}<a href="{{ member.youtube }}"><i class="mdi mdi-youtube"></i></a>{% endif %}
{% if member.instagram and member.instagram != "" %}<a href="{{ member.instagram }}"><i class="mdi mdi-instagram"></i></a>{% endif %}
</div>
<p>{{ member.description }}</p>
</div>
{% assign number_printed = counter | modulo: 3 %}
{% if number_printed == 0 %}
</div>
<div class="row">
{% endif %}
{% endfor %}

<!-- Grad students -->
{% for member in site.data.grad_students.items %}
{% assign counter = counter | plus: 1 %}
<div class="col-sm-4 clearfix" style="text-align: center; ">
<div style="display: flex; justify-content: center;">
<div class="image-cropper">
<img class="person-pic" src="{{ site.baseurl }}/images/teampic/{{ member.photo }}" alt="{{ member.name }} photo"/>
</div>
</div>
<h4><b>{{ member.name }}</b></h4>
<i>{{ member.info }} <br> </i>
<div style="display: flex; justify-content: center; gap: 8px;">
{% if member.website and member.website != "" %}<a href="{{ member.website }}"><i class="mdi mdi-web"></i></a>{% endif %}
{% if member.twitter and member.twitter != "" %}<a href="{{ member.twitter }}"><i class="mdi mdi-twitter"></i></a>{% endif %}
{% if member.linkedin and member.linkedin != "" %}<a href="{{ member.linkedin }}"><i class="mdi mdi-linkedin"></i></a>{% endif %}
{% if member.github and member.github != "" %}<a href="{{ member.github }}"><i class="mdi mdi-github"></i></a>{% endif %}
{% if member.google_scholar and member.google_scholar != "" %}<a href="{{ member.google_scholar }}"><i class="mdi mdi-school"></i></a>{% endif %}
{% if member.youtube and member.youtube != "" %}<a href="{{ member.youtube }}"><i class="mdi mdi-youtube"></i></a>{% endif %}
{% if member.instagram and member.instagram != "" %}<a href="{{ member.instagram }}"><i class="mdi mdi-instagram"></i></a>{% endif %}
</div>
<p>{{ member.description }}</p>
</div>
{% assign number_printed = counter | modulo: 3 %}
{% if number_printed == 0 %}
</div>
<div class="row">
{% endif %}
{% endfor %}
</div>

---
<h2 style="text-align: center; padding: 30px">Masters & Visiting Students</h2>
<div class="row">
{% for member in site.data.msvisit.items %}
<div class="col-sm-4 clearfix" style="text-align: center; ">
<div style="display: flex; justify-content: center;">
</div>
<h4><b>{{ member.name }}</b></h4>
<i>{{ member.info }} <br> </i>
</div>
{% assign number_printed = forloop.index | modulo: 3 %}
{% if number_printed == 0 %}
</div>
<div class="row">
{% endif %}
{% endfor %}
</div>

---
<h2 style="text-align: center; padding: 30px">Undergraduates</h2>
<div class="row">
{% for member in site.data.undergrads.items %}
<div class="col-sm-4 clearfix" style="text-align: center; ">
<div style="display: flex; justify-content: center;">
</div>
<h4><b>{{ member.name }}</b></h4>
<i>{{ member.info }} <br> </i>
</div>
{% assign number_printed = forloop.index | modulo: 3 %}
{% if number_printed == 0 %}
</div>
<div class="row">
{% endif %}
{% endfor %}
</div>

## Lab Alumni
{% for member in site.data.alumni.items %}
{% if member.link and member.link != "" %}
- [{{ member.name }}]({{ member.link }}) ({{ member.previous }}) {% if member.current and member.current != "" %} &rarr; {{ member.current }} {% endif %}
{% else %}
- {{ member.name }} ({{ member.previous }}) {% if member.current and member.current != "" %} &rarr; {{ member.current }} {% endif %}
{% endif %}
{% endfor %}
