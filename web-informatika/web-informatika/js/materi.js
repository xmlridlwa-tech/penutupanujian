(function () {
  const tabs = document.querySelectorAll(".subject-tabs button");
  const subs = document.querySelectorAll(".subject");

  function show(target) {
    tabs.forEach((b) => b.classList.toggle("active", b.dataset.target === target));
    subs.forEach((s) => s.classList.toggle("active", s.id === target));
  }

  tabs.forEach((b) => {
    b.addEventListener("click", () => {
      show(b.dataset.target);
      history.replaceState(null, "", "#" + b.dataset.target);
    });
  });

  const fromHash = location.hash.replace("#", "");
  if (fromHash === "word" || fromHash === "python") show(fromHash);
})();
