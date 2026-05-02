const staggerGroups = document.querySelectorAll(".stagger-group");

staggerGroups.forEach((group) => {
  const staggerItems = group.querySelectorAll(".stagger-item.reveal-up");
  staggerItems.forEach((item, index) => {
    item.style.setProperty("--stagger-delay", `${index * 130}ms`);
  });
});
