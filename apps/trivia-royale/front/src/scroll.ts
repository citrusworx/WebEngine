export function scrollToSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ block: "start" });
}
