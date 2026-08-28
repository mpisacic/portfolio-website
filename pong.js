// A single bouncing ball, driven by requestAnimationFrame.
// Positions are in CSS pixels; the canvas backing store is scaled for DPR.

export function initializePongGame(canvas, onExit) {
  const ctx = canvas.getContext('2d');

  let width = canvas.width;
  let height = canvas.height;
  let last = 0;
  let frameId = 0;

  const PLAYER_HEIGHT = 50;
  const PLAYER_WIDTH = 10;
  const PLAYER_OFFSET = 20;
  const PLAYER_SPEED = 320;  // px per second
  const SCORE_OFFSET = 40;   // gap between each score and the centre line
  // AI_SPEED / MAX_BOUNCE_VY is the fraction of the paddle face that produces
  // a shot the AI can still track. At 320/420 the outer ~24% at each end beats
  // it. Lower this to widen the winning zone, raise it to narrow it.
  const AI_SPEED = 320;
  const AI_DEAD_ZONE = 10;   // px of slack before the AI bothers to correct
  const AI_MAX_ERROR = 40;   // px of aim error, redrawn once per approach
  const MAX_BOUNCE_VY = 420; // vy off an edge hit — must exceed AI_SPEED to be
                             // beatable, since that cap is what the AI can chase
  const BALL_R = 6;
  const MAX_DT = 0.1;      // clamp so a backgrounded tab can't teleport the ball

  // Held-key state. Movement is applied in update() from these flags rather
  // than from the keydown event itself, so holding a key moves the paddle
  // smoothly instead of waiting on the OS key-repeat delay.
  const keys = { up: false, down: false };

  // AI aim state. Held across frames so the error is drawn once per approach
  // rather than every frame.
  let aiError = 0;
  let ballWasInbound = false;

  const ballStartPosition = { x: (width / 2) - BALL_R, y: (height / 2) - BALL_R };

  // Ball x,y coordinates will by convention always be at the center of a player object
  const ball = { x: ballStartPosition.x, y: ballStartPosition.y, vx: 260, vy: 180 };   // velocity in px per second

  // Player x,y coordinates will by convention always be at the center of a player object
  const player1 = { x: PLAYER_OFFSET + (PLAYER_WIDTH / 2), y: (height / 2) - (PLAYER_HEIGHT / 2), score: 0 };
  const player2 = { x: width - (PLAYER_WIDTH / 2) - PLAYER_OFFSET, y: (height / 2) - (PLAYER_HEIGHT / 2), score: 0 };

  function buildGameObjects() {
    const middleX = width / 2;
    
    ctx.fillRect(middleX - 5, 0, 10, height);
  }

  function update(dt) {
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;

    const ballLeftCollisionEdge = ball.x - (BALL_R / 2);
    const ballRightCollisionEdge = ball.x + (BALL_R / 2);
    const ballCollisionYRange = [ball.y - (BALL_R / 2), ball.y + (BALL_R / 2)];

    // ----- Start ball/player collision detection -----
    const player1XCollisionEdge  = player1.x + (PLAYER_WIDTH / 2);
    const player1CollisionYRange = [player1.y - (PLAYER_HEIGHT / 2), player1.y + (PLAYER_HEIGHT + 2)];

    const isCollidingWithPlayer1ByX = ballLeftCollisionEdge <= player1XCollisionEdge;
    const isCollidingWithPlayer1ByY = 
        (ballCollisionYRange[0] >= player1CollisionYRange[0] && ballCollisionYRange[0] <= player1CollisionYRange[1]) ||
        (ballCollisionYRange[1] >= player1CollisionYRange[0] && ballCollisionYRange[1] <= player1CollisionYRange[1]);

    if (isCollidingWithPlayer1ByX && isCollidingWithPlayer1ByY) {
        deflect(player1);
        return;
    }

    const player2XCollisionEdge  = player2.x - (PLAYER_WIDTH / 2);
    const player2CollisionYRange = [player2.y - (PLAYER_HEIGHT / 2), player2.y + (PLAYER_HEIGHT + 2)];

    const isCollidingWithPlayer2ByX = ballRightCollisionEdge >= player2XCollisionEdge;
    const isCollidingWithPlayer2ByY = 
        (ballCollisionYRange[0] >= player2CollisionYRange[0] && ballCollisionYRange[0] <= player2CollisionYRange[1]) ||
        (ballCollisionYRange[1] >= player2CollisionYRange[0] && ballCollisionYRange[1] <= player2CollisionYRange[1]);

     if (isCollidingWithPlayer2ByX && isCollidingWithPlayer2ByY) {
        deflect(player2);
        return;
    }
    

    // ----- End ball/player collision detection.  -----

    if (ball.x <= BALL_R) {
        // Handle player 2 score + 1
        player2.score++;

        respawnBall();
    }

    if (ball.x - BALL_R >= width) {
        // Handle player 1 score + 1
        player1.score++;

        respawnBall();
    }

    // Reflection off top and bottom walls
    if (ball.y - BALL_R < 0) {
      ball.y = BALL_R;
      ball.vy = Math.abs(ball.vy);
    } else if (ball.y + BALL_R > height) {
      ball.y = height - BALL_R;
      ball.vy = -Math.abs(ball.vy);
    }


    // -1 up, +1 down, 0 when neither or both are held.
    const dir = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
    movePlayer(player1, dir * PLAYER_SPEED * dt);

    updatePlayer2AI(dt);
  }

  // Bounce the ball off a paddle, angling it by where it struck: dead centre
  // sends it flat, the edges send it steep. Without this vy stays at its
  // starting value forever, and a constant vy means the AI either always
  // outruns the ball or never does — there is no playable middle.
  function deflect(player) {
    // -1 at the paddle's top edge, 0 at its centre, +1 at its bottom edge.
    const offset = (ball.y - player.y) / (PLAYER_HEIGHT / 2);

    ball.vx *= -1;
    ball.vy = Math.max(-1, Math.min(1, offset)) * MAX_BOUNCE_VY;
  }

  // Where the ball will cross player 2's x, with wall bounces folded in.
  function predictInterceptY() {
    const timeToReach = (player2.x - ball.x) / ball.vx;

    // Already level with or past the paddle — nothing left to predict.
    if (!isFinite(timeToReach) || timeToReach <= 0) return ball.y;

    const rawY = ball.y + ball.vy * timeToReach;

    // The ball reflects between these two lines, so its y over time traces a
    // triangle wave. Fold the unbounded prediction back into that band rather
    // than stepping through each bounce.
    const min = BALL_R;
    const max = height - BALL_R;
    const span = max - min;

    if (span <= 0) return ball.y;

    let folded = (rawY - min) % (2 * span);
    if (folded < 0) folded += 2 * span;
    if (folded > span) folded = 2 * span - folded;

    return folded + min;
  }

  // Predicts the intercept rather than chasing the ball's current y, so it
  // commits early instead of trailing behind. Two things keep it beatable:
  // it only reacts once the ball is on its own half, and each approach gets a
  // fresh aim error.
  function updatePlayer2AI(dt) {
    const inbound = ball.vx > 0 && ball.x > width / 2;

    // Re-aim once per approach. Rolling the error every frame would just
    // jitter the target and average out to no error at all.
    if (inbound && !ballWasInbound) {
      aiError = (Math.random() * 2 - 1) * AI_MAX_ERROR;
    }
    ballWasInbound = inbound;

    // Nothing to chase while the ball is heading away — drift back to centre,
    // which is what a decent player does anyway.
    const target = inbound ? predictInterceptY() + aiError : height / 2;
    const diff = target - player2.y;

    // Close enough. Without this the paddle twitches either side of the
    // target every frame once it has arrived.
    if (Math.abs(diff) < AI_DEAD_ZONE) return;

    // Never step past the target, or the paddle oscillates around it.
    const step = Math.sign(diff) * Math.min(Math.abs(diff), AI_SPEED * dt);
    movePlayer(player2, step);
  }

  function render() {
    ctx.clearRect(0, 0, width, height);

    // Render center line
    ctx.fillStyle = '#155d35';
    ctx.fillRect(width / 2 - 5, 0, 10, height);

    ctx.font = "14px JetBrains Mono";
    ctx.fillText("Press ESC to exit", 20, 50);

    ctx.font = "64px JetBrains Mono";
    // Scores sit either side of the centre line. Anchoring each one on its
    // inner edge keeps the gap constant as the scores grow past one digit.
    ctx.textAlign = 'right';
    ctx.fillText(player1.score, (width / 2) - SCORE_OFFSET, 100);

    ctx.textAlign = 'left';
    ctx.fillText(player2.score, (width / 2) + SCORE_OFFSET, 100);

    ctx.fillStyle = '#4dff9f';

    // Player 1
    ctx.fillRect(player1.x - (PLAYER_WIDTH / 2), player1.y - (PLAYER_HEIGHT / 2), PLAYER_WIDTH, PLAYER_HEIGHT);

    // Player 2
    ctx.fillRect(player2.x - (PLAYER_WIDTH / 2), player2.y - (PLAYER_HEIGHT / 2), PLAYER_WIDTH, PLAYER_HEIGHT);

    ctx.fillRect(ball.x - BALL_R, ball.y - BALL_R, BALL_R * 2, BALL_R * 2);
  }

  function respawnBall() {
    ball.x = ballStartPosition.x
    ball.y = ballStartPosition.y;

    ball.vx *= Math.random() < 0.5 ? 1 : -1;
    ball.vy *= Math.random() < 0.5 ? 1 : -1;
  }

  function frame(now) {
    const dt = Math.min((now - last) / 1000, MAX_DT);
    last = now;

    update(dt);
    render();

    frameId = requestAnimationFrame(frame);
  }

  function movePlayer(player, pos) { // pos can be positive or negative delta
    const playerYTopPosition = player.y - (PLAYER_HEIGHT / 2);
    const playerYBottomPosition = player.y + (PLAYER_HEIGHT / 2);

    if (playerYTopPosition <= 0 && pos < 0) {
        return;
    }

    if (playerYBottomPosition >= height && pos > 0) {
        return;
    }

    player.y += pos;
  }

  function onKeyDown(e) {
    if (e.key === "Escape") {
        cancelAnimationFrame(frameId);
        onExit();
        return;
    }

    if (e.key === 'ArrowUp') {
      keys.up = true;
      e.preventDefault();   // stop the page scrolling under the game
    } else if (e.key === 'ArrowDown') {
      keys.down = true;
      e.preventDefault();
    }
  }

  function onKeyUp(e) {
    if (e.key === 'ArrowUp') keys.up = false;
    else if (e.key === 'ArrowDown') keys.down = false;
  }

  // If the window loses focus mid-hold the keyup never arrives, which would
  // leave the paddle gliding forever. Drop all held keys instead.
  function onBlur() {
    keys.up = false;
    keys.down = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);

  // rAF pauses while the tab is hidden; reset the clock on return so the first
  // frame back doesn't bill the ball for time it never rendered.
  function onVisibility() {
    if (!document.hidden) last = performance.now();
  }

 frameId = requestAnimationFrame(frame);
}
