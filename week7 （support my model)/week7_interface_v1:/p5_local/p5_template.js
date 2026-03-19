/**
 * p5_template.js
 * Minimal p5 sketch for p5.js web editor: https://editor.p5js.org/
 * Copy this entire file into the editor and run.
 *
 * Teaches: draw loop, shape, size change, animation, interaction.
 */

function setup() {
  createCanvas(400, 300);
}

function draw() {
  background(240);

  // One shape - rectangle
  // EDIT HERE: change position, size, colour
  fill(50, 100, 200);
  rect(50, 50, 80, 60);

  // Size changes over time (animation)
  // EDIT HERE: change the formula to vary width or height
  const w = 60 + sin(frameCount * 0.05) * 20;
  fill(200, 100, 50);
  rect(180, 100, w, 50);

  // Interaction: mouse position affects a value
  // EDIT HERE: map mouseX to a different property
  const size = map(mouseX, 0, width, 10, 80);
  fill(100, 200, 100);
  ellipse(320, 150, size, size);
}
