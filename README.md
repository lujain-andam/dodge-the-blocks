# Dodge the Blocks

A simple 2D survival arcade game developed for Lab 3 using native WebGL, HTML, CSS, and JavaScript. The player controls a cyan block while avoiding falling red obstacles. The objective is to survive for as long as possible.

## Features
- Native WebGL rendering with vertex and fragment shaders
- Keyboard and on-screen movement controls
- Randomly generated falling obstacles
- Score based on survival time (10 points per second)
- Increasing difficulty every 12 seconds
- Collision detection, game-over screen, and restart
- Best score saved in browser local storage when available
- Responsive layout with no external dependencies

## How to run
1. Download or clone the repository.
2. Open the project folder.
3. Open `index.html` in a modern browser with WebGL enabled.
4. Click **Start game**.

No package installation, server, or internet connection is required.

## How to play
| Control | Action |
| --- | --- |
| Left arrow / A | Move left |
| Right arrow / D | Move right |
| On-screen arrow buttons | Move using mouse or touch |
| Start game / Play again | Start or restart |

Avoid touching the red obstacles. The score increases as you survive. The game ends on collision.

## Technologies
- **HTML5** — canvas and interface structure
- **CSS3** — layout and styling
- **JavaScript** — game logic and input
- **WebGL** — GPU-based 2D rendering
- **GLSL** — vertex and fragment shaders

## Project structure
```
dodge-the-blocks/
├── index.html    # Game interface and canvas
├── style.css     # Visual design and responsive layout
├── game.js      # WebGL rendering and game mechanics
└── README.md    # Project documentation
```

## How the game works
1. WebGL initializes a shader program and vertex buffer.
2. Each rectangle is constructed from two triangles and sent to the GPU.
3. The vertex shader converts pixel coordinates into WebGL clip-space coordinates; the fragment shader applies its color.
4. The animation loop uses requestAnimationFrame and elapsed time to update movement and falling obstacles.
5. Axis-aligned bounding-box collision detection checks whether an obstacle overlaps the player.
6. The game displays the score, difficulty level, and game-over state, and allows restarting.

## Testing checklist
- Start the game and confirm the player and obstacles render.
- Hold left/right or A/D and verify movement and boundary limits.
- Avoid obstacles and observe the score increasing.
- Allow a collision and confirm the game-over screen.
- Click Play again and verify the score resets.
- Check that the best score remains after restarting.

## Limitations
The game requires a browser with WebGL support. Scores are saved locally, not shared between devices. There is no multiplayer or online leaderboard.

## Author
[Your Name] — BS Information Technology

Lab 3 — WebGL Game Development
