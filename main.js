canvascolor = "rgba(19, 23, 26, 1)";
var canvas = document.getElementById('screen');
var ctx = canvas.getContext('2d');


var click = false
var mouseX = 0;
var mouseY = 0;

// lowkey vibe-coded the hover, click, and drag.
class Lattice{
    constructor(b1, b2){
        this.b1 = {x: b1.x, y: -b1.y};
        this.b2 = {x: b2.x, y: -b2.y};
        
        this.scale = 1;
        this.gridStride = 1;
        this.resize();
        
        this.dotcolor = "rgba(150, 150, 150, 1)";
        this.gridColor = "rgba(80, 80, 80, 0.5)";
        this.xcolor = "rgba(255, 100, 100, 1)";
        this.ycolor = "rgba(100, 100, 200, 1)";
        this.b1color = "rgba(255, 0, 255, 1)";
        this.b2color = "rgba(0, 255, 0, 1)";
        this.hoverColor = "rgba(255, 255, 0, 1)";
        this.hoverBasis = null;
        this.hoverThreshold = 12;
        this.draggingBasis = null;
    }
    resize(){
        let b1len = Math.hypot(this.b1.x, this.b1.y);
        let b2len = Math.hypot(this.b2.x, this.b2.y);
        this.scale = 0.2 * Math.min(canvas.width, canvas.height) / Math.max(b1len, b2len); // pixels per unit
        let intWidth = canvas.width / this.scale;
        // want gridStride*x = intWidth, where x is between 5 and 10
        let xLines = intWidth / 5
        this.gridStride = Math.max(Math.round((xLines) / 2), 1);
        console.log("scale:", this.scale, "gridStride:", this.gridStride);
    }
    is_basis(){
        return (this.b1.x*this.b2.y - this.b1.y*this.b2.x) != 0;
    }
    distance(x1, y1, x2, y2){
        return Math.hypot(x2-x1, y2-y1);
    }
    pointToSegmentDistance(px, py, x1, y1, x2, y2){
        let vx = x2 - x1;
        let vy = y2 - y1;
        let wx = px - x1;
        let wy = py - y1;
        let c1 = vx * wx + vy * wy;
        if (c1 <= 0) return Math.hypot(px - x1, py - y1);
        let c2 = vx * vx + vy * vy;
        if (c2 <= 0) return Math.hypot(px - x1, py - y1);
        let t = c1 / c2;
        if (t >= 1) return Math.hypot(px - x2, py - y2);
        let projx = x1 + t * vx;
        let projy = y1 + t * vy;
        return Math.hypot(px - projx, py - projy);
    }
    canvasToBasisCoords(mx, my){
        let ox = canvas.width / 2;
        let oy = canvas.height / 2;
        return {
            x: (mx - ox) / this.scale,
            y: (my - oy) / this.scale,
        };
    }
    snapToNearestInt(v){
        return {
            x: Math.round(v.x),
            y: Math.round(v.y),
        };
    }
    dragBasisEndpoint(mx, my){
        if (!this.draggingBasis) return;
        let candidate = this.canvasToBasisCoords(mx, my);
        let snapped = this.snapToNearestInt(candidate);
        if (snapped.x === 0 && snapped.y === 0) return;
        if (this.draggingBasis === 'b1') {
            this.b1 = snapped;
        } else if (this.draggingBasis === 'b2') {
            this.b2 = snapped;
        }
    }
    updateHover(mx, my){
        let ox = canvas.width / 2;
        let oy = canvas.height / 2;
        let b1x = ox + this.b1.x * this.scale;
        let b1y = oy + this.b1.y * this.scale;
        let b2x = ox + this.b2.x * this.scale;
        let b2y = oy + this.b2.y * this.scale;
        if (this.draggingBasis) {
            this.dragBasisEndpoint(mx, my);
            this.hoverBasis = this.draggingBasis;
            canvas.style.cursor = 'pointer';
            return;
        }
        let d1 = this.distance(mx, my, b1x, b1y);
        let d2 = this.distance(mx, my, b2x, b2y);
        if (d1 <= this.hoverThreshold && d1 < d2) {
            this.hoverBasis = 'b1';
        } else if (d2 <= this.hoverThreshold) {
            this.hoverBasis = 'b2';
        } else {
            this.hoverBasis = null;
        }
        canvas.style.cursor = this.hoverBasis ? 'pointer' : 'default';
    }
    dot(x, y, r, color){
        ctx.beginPath();
        ctx.arc(x, y, r, 0, 2 * Math.PI);
        ctx.fillStyle = color;
        ctx.fill();
    }
    draw_line(x1, y1, x2, y2, color, width = 2){
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.stroke();
    }
    draw_vector(v, color, width = 2){
        let ox = canvas.width/2;
        let oy = canvas.height/2;
        this.draw_line(ox, oy, ox + v.x*this.scale, oy + v.y*this.scale, color, width);
    }
    draw_dot_at_endpoint(v, color){
        let ox = canvas.width/2;
        let oy = canvas.height/2;
        this.dot(ox + v.x*this.scale, oy + v.y*this.scale, 8, color);
    }
    draw_basis(){
        let b1color = this.hoverBasis === 'b1' ? this.hoverColor : this.b1color;
        let b2color = this.hoverBasis === 'b2' ? this.hoverColor : this.b2color;
        let b1width = this.hoverBasis === 'b1' ? 4 : 2;
        let b2width = this.hoverBasis === 'b2' ? 4 : 2;
        this.draw_vector(this.b1, b1color, b1width);
        this.draw_vector(this.b2, b2color, b2width);
        if(this.hoverBasis === 'b1') this.draw_dot_at_endpoint(this.b1, this.hoverColor);
        if(this.hoverBasis === 'b2') this.draw_dot_at_endpoint(this.b2, this.hoverColor);
    }
    draw_axes(){
        this.draw_vector({x: 0, y: canvas.height}, this.ycolor);
        this.draw_vector({x: 0, y: -canvas.height}, this.ycolor);
        this.draw_vector({x: canvas.width, y: 0}, this.xcolor);
        this.draw_vector({x: -canvas.width, y: 0}, this.xcolor);
    }
    draw_grid(show_all = false){
        // Draw grid lines
        let ox = canvas.width/2;
        let oy = canvas.height/2;
        let temp = this.gridStride;
        if (show_all){
            this.gridStride = Math.max(Math.round(this.gridStride/50), 1);
        }
        for(let i = -Math.ceil(ox / (this.gridStride * this.scale)); i <= Math.ceil(ox / (this.gridStride * this.scale)); i++){
            this.draw_line(ox + i * this.gridStride * this.scale, 0, ox + i * this.gridStride * this.scale, canvas.height, this.gridColor, 1);
        }
        for(let j = -Math.ceil(oy / (this.gridStride * this.scale)); j <= Math.ceil(oy / (this.gridStride * this.scale)); j++){
            this.draw_line(0, oy + j * this.gridStride * this.scale, canvas.width, oy + j * this.gridStride * this.scale, this.gridColor, 1);
        }
        this.gridStride = temp;
    }
    draw_dots(){
        // origin in center of screen
        let ox = canvas.width/2;
        let oy = canvas.height/2;
        let x_vals = [0];
        let y_vals = [0];
        // compute positive linear combinations within screen dumbly
        for(var i = 0; i < 30; i++){
            for(var j = 0; j < 30; j++){
                let x = this.b1.x*i + this.b2.x*j;
                let y = this.b1.y*i + this.b2.y*j;
                if (ox + x*this.scale > 0 && ox + x*this.scale < canvas.width && oy + y*this.scale > 0 && oy + y*this.scale < canvas.height){
                    x_vals.push(x);
                    y_vals.push(y);
                }
                x = this.b1.x*i - this.b2.x*j;
                y = this.b1.y*i - this.b2.y*j;
                if (ox + x*this.scale > 0 && ox + x*this.scale < canvas.width && oy + y*this.scale > 0 && oy + y*this.scale < canvas.height){
                    x_vals.push(x);
                    y_vals.push(y);
                }
            }
        }
        for(var i = 0; i < x_vals.length; i++){
            this.dot(ox + x_vals[i]*this.scale, oy + y_vals[i]*this.scale, 5, this.dotcolor);
            this.dot(ox - x_vals[i]*this.scale, oy - y_vals[i]*this.scale, 5, this.dotcolor);
        }
    }
    draw_fundamental_domain(){
        let ox = canvas.width/2;
        let oy = canvas.height/2;
        let b1x = this.b1.x * this.scale;
        let b1y = this.b1.y * this.scale;
        let b2x = this.b2.x * this.scale;
        let b2y = this.b2.y * this.scale;
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(ox + b1x, oy + b1y);
        ctx.lineTo(ox + b1x + b2x, oy + b1y + b2y);
        ctx.lineTo(ox + b2x, oy + b2y);
        ctx.closePath();
        ctx.fillStyle = "rgba(0, 255, 255, 0.2)";
        ctx.fill();
    }

    draw(){
        this.updateHover(mouseX, mouseY);
        this.draw_axes();
        if (!this.is_basis()) {
            return
        }
        this.draw_grid(this.hoverBasis != null);
        if (click) {
            this.draw_fundamental_domain();
        }
        this.draw_dots();
        this.draw_basis();
    }
    randomize_basis(){
        // find a different basis that generates the same lattice
        const steps = [[1, 0], [-1, 0], [1, 1]];
        const num_steps = 1;
        for (let i = 0; i < num_steps; i++){
            let step = steps[Math.floor(Math.random() * steps.length)];
            let new_b1 = {x: step[0]*this.b1.x + step[1]*this.b2.x, y: step[0]*this.b1.y + step[1]*this.b2.y};
            this.b1 = new_b1;

            step = steps[Math.floor(Math.random() * steps.length)];
            let new_b2 = {x: step[0]*this.b2.x + step[1]*this.b1.x, y: step[0]*this.b2.y + step[1]*this.b1.y};
            this.b2 = new_b2;
        }
        this.resize();
    }
}


function fillscreen(){
    ctx.fillStyle = canvascolor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "rgba(255, 245, 80, 1)";
    ctx.font = canvas.width / 30 + "px Arial";
}

lat = new Lattice({x: 7, y: 1}, {x: -3, y: 5});

let oldTime = 0;
function loop(timestamp){
    fillscreen();
    lat.draw();
    oldTime = timestamp;
    requestAnimationFrame(loop)
}

requestAnimationFrame(loop);