(() => {
  const studies = window.caseStudies;
  const keys = Object.keys(studies);
  const key = new URLSearchParams(window.location.search).get('project');
  const study = keys.includes(key) ? studies[key] : null;
  const byId = (id) => document.getElementById(id);
  byId('studyYear').textContent = new Date().getFullYear();

  if (!study) {
    byId('studyMissing').hidden = false;
    return;
  }

  document.title = study.title + ' | M Saif Ali';
  const fields = {
    studyTitle: study.title, studyCrumb: study.title, studyOverview: study.overview,
    studyChallenge: study.challenge, studySolution: study.solution,
    studyImplementation: study.implementation, studyTakeaways: study.takeaways,
    studyClient: study.client, studyCategory: study.category
  };
  Object.entries(fields).forEach(([id, value]) => { byId(id).textContent = value; });
  const image = byId('studyImage');
  image.src = study.image;
  image.alt = study.title + ' project preview';
  byId('studyFullImage').href = study.image;
  if (study.live) {
    byId('studyLive').href = study.live;
    byId('studyLive').hidden = false;
  }
  study.features.forEach((feature) => {
    const item = document.createElement('li');
    item.textContent = feature;
    byId('studyFeatures').append(item);
  });
  study.technologies.forEach((technology) => {
    const tag = document.createElement('span');
    tag.textContent = technology;
    byId('studyTech').append(tag);
  });
  const next = keys[(keys.indexOf(key) + 1) % keys.length];
  byId('nextStudy').href = 'case-study.html?project=' + encodeURIComponent(next);
  byId('nextStudy').textContent = 'Next: ' + studies[next].title + ' →';
  byId('studyContent').hidden = false;
})();
