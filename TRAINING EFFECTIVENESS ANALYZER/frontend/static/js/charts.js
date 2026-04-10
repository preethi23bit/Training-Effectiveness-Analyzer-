// Pure Canvas API Chart renderer with Animation
function drawBarChart(canvasId, labels, data, title) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width * 2;
    canvas.height = rect.height * 2;
    ctx.scale(2, 2);
    
    // Dimensions
    const width = rect.width;
    const height = rect.height;
    const padding = 40;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;
    
    const maxVal = Math.max(...data, 100); 
    
    let progress = 0;
    const duration = 1000;
    let startTime = null;

    function render(timestamp) {
        if (!startTime) startTime = timestamp;
        const elapsed = timestamp - startTime;
        progress = Math.min(elapsed / duration, 1);
        const easeProgress = 1 - Math.pow(1 - progress, 4);

        ctx.clearRect(0, 0, width, height);
        
        ctx.fillStyle = '#64748b';
        ctx.font = 'bold 14px sans-serif';
        ctx.fillText(title, padding, padding - 15);
        
        ctx.beginPath();
        ctx.moveTo(padding, padding);
        ctx.lineTo(padding, height - padding);
        ctx.lineTo(width - padding, height - padding);
        ctx.strokeStyle = '#e2e8f0';
        ctx.stroke();
        
        const barWidth = chartWidth / labels.length * 0.6;
        const spacing = chartWidth / labels.length;
        
        for (let i = 0; i < labels.length; i++) {
            const val = data[i];
            const animatedVal = val * easeProgress;
            const barHeight = (animatedVal / maxVal) * chartHeight;
            const x = padding + (i * spacing) + (spacing - barWidth) / 2;
            const y = height - padding - barHeight;
            
            ctx.fillStyle = '#2563eb';
            ctx.beginPath();
            ctx.moveTo(x, height - padding);
            if (barHeight > 4) {
                 ctx.lineTo(x, y + 4);
                 ctx.quadraticCurveTo(x, y, x + 4, y);
                 ctx.lineTo(x + barWidth - 4, y);
                 ctx.quadraticCurveTo(x + barWidth, y, x + barWidth, y + 4);
            } else {
                 ctx.lineTo(x, height - padding - barHeight);
                 ctx.lineTo(x + barWidth, height - padding - barHeight);
            }
            ctx.lineTo(x + barWidth, height - padding);
            ctx.fill();
            
            ctx.globalAlpha = progress;
            ctx.fillStyle = '#1d4ed8';
            ctx.font = 'bold 12px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(animatedVal.toFixed(1), x + barWidth / 2, y - 5);
            ctx.globalAlpha = 1.0;

            ctx.fillStyle = '#0f172a';
            ctx.font = '12px sans-serif';
            let displayLabel = labels[i].length > 12 ? labels[i].substring(0, 10) + '...' : labels[i];
            ctx.fillText(displayLabel, x + barWidth / 2, height - padding + 15);
        }

        if (progress < 1) requestAnimationFrame(render);
    }
    requestAnimationFrame(render);
}

// Multi-metric chart manually drawn
function drawMultiBarChart(canvasId, labels, datasets, title) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width * 2;
    canvas.height = rect.height * 2;
    ctx.scale(2, 2);
    
    const width = rect.width;
    const height = rect.height;
    const padding = 50;
    const chartWidth = width - padding * 2;
    const chartHeight = height - padding * 2;
    
    // Find Max (Normalize scores to 100 scale logically, Behaviour is 1-5 so we x20)
    const maxVal = 100;
    
    let progress = 0;
    const duration = 1200;
    let startTime = null;

    function render(timestamp) {
        if (!startTime) startTime = timestamp;
        const elapsed = timestamp - startTime;
        progress = Math.min(elapsed / duration, 1);
        const easeProgress = 1 - Math.pow(1 - progress, 4);

        ctx.clearRect(0, 0, width, height);
        
        ctx.fillStyle = '#64748b';
        ctx.font = 'bold 14px sans-serif';
        ctx.fillText(title, padding, padding - 25);
        
        // Legend
        const colors = ['#2563eb', '#10b981', '#f59e0b'];
        let legendX = padding + 150;
        datasets.forEach((ds, idx) => {
            ctx.fillStyle = colors[idx];
            ctx.fillRect(legendX, padding - 35, 12, 12);
            ctx.fillStyle = '#0f172a';
            ctx.font = '12px sans-serif';
            ctx.textAlign = 'left';
            ctx.fillText(ds.label, legendX + 18, padding - 25);
            legendX += 120;
        });

        // Axes
        ctx.beginPath();
        ctx.moveTo(padding, padding);
        ctx.lineTo(padding, height - padding);
        ctx.lineTo(width - padding, height - padding);
        ctx.strokeStyle = '#e2e8f0';
        ctx.stroke();
        
        // Bars
        const numSets = datasets.length;
        const groupSpacing = chartWidth / labels.length;
        const barWidth = (groupSpacing * 0.7) / numSets;
        
        for (let i = 0; i < labels.length; i++) {
            const groupXCenter = padding + (i * groupSpacing) + (groupSpacing / 2);
            
            datasets.forEach((ds, setIdx) => {
                let val = ds.data[i];
                // normalize behaviour 1-5 to 0-100 for height scaling just for this chart (or just scale down)
                // Actually, if val is 1-5, (val/5)*100
                const scalingVal = ds.label.includes('Behaviour') ? (val / 5) * 100 : val;
                
                const animatedVal = scalingVal * easeProgress;
                const barHeight = (animatedVal / maxVal) * chartHeight;
                
                // Offset each bar within the group
                const xOffset = (setIdx - (numSets/2)) * barWidth + (barWidth/2);
                const x = groupXCenter + xOffset;
                const y = height - padding - barHeight;
                
                ctx.fillStyle = colors[setIdx];
                ctx.fillRect(x, y, barWidth - 2, barHeight);
                
                // Value text
                ctx.globalAlpha = progress;
                ctx.fillStyle = '#475569';
                ctx.font = '10px sans-serif';
                ctx.textAlign = 'center';
                // Show original val, not scaled
                ctx.fillText(val > 0 ? val.toFixed(1) : '', x + barWidth/2 - 1, y - 4);
                ctx.globalAlpha = 1.0;
            });
            
            // X Label
            ctx.fillStyle = '#0f172a';
            ctx.font = '12px sans-serif';
            ctx.textAlign = 'center';
            let displayLabel = labels[i].length > 10 ? labels[i].substring(0, 8) + '...' : labels[i];
            ctx.fillText(displayLabel, groupXCenter, height - padding + 18);
        }

        if (progress < 1) requestAnimationFrame(render);
    }
    requestAnimationFrame(render);
}
