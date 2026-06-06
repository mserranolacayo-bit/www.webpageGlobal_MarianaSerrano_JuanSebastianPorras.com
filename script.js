let pdfChart;
let histogramChart;
let uploadedData = [];

document.addEventListener("DOMContentLoaded", () => {
    createParameterPanel();

    document
        .getElementById("distribution")
        .addEventListener("change", createParameterPanel);
});

function createParameterPanel() {

    const dist = document.getElementById("distribution").value;
    const panel = document.getElementById("parameterPanel");

    if (dist === "uniform") {

        panel.innerHTML = `
        <input id="a" type="number" value="0" placeholder="Lower bound">
        <input id="b" type="number" value="10" placeholder="Upper bound">
        `;

    }

    else if (dist === "triangular") {

        panel.innerHTML = `
        <input id="a" type="number" value="0">
        <input id="b" type="number" value="10">
        <input id="c" type="number" value="5" placeholder="Mode">
        `;

    }

    else if (dist === "linear") {

        panel.innerHTML = `
        <input id="a" type="number" value="0">
        <input id="b" type="number" value="10">

        <select id="direction">
            <option value="inc">Increasing</option>
            <option value="dec">Decreasing</option>
        </select>
        `;

    }

    else if (dist === "piecewise") {

        panel.innerHTML = `
        <input id="a" type="number" value="0">
        <input id="b" type="number" value="5">
        <input id="c" type="number" value="10">
        `;

    }

    else {

        panel.innerHTML = `
        <input id="mu" type="number" value="0">
        <input id="sigma" type="number" value="1">
        `;

    }

    updateDistribution();
}

function uniformPDF(x, a, b) {

    if (x < a || x > b) return 0;
    return 1 / (b - a);
}

function triangularPDF(x, a, b, c) {

    if (x < a || x > b) return 0;

    if (x <= c)
        return (2 * (x - a)) / ((b - a) * (c - a));

    return (2 * (b - x)) / ((b - a) * (b - c));
}

function linearPDF(x, a, b, direction) {

    if (x < a || x > b) return 0;

    if (direction === "inc")
        return (2 * (x - a)) / ((b - a) ** 2);

    return (2 * (b - x)) / ((b - a) ** 2);
}

function piecewisePDF(x, a, b, c) {

    if (x < a || x > c) return 0;

    const h1 = 0.12;
    const h2 = 0.08;

    if (x <= b) return h1;

    return h2;
}

function normalPDF(x, mu, sigma) {

    return (
        (1 / (sigma * Math.sqrt(2 * Math.PI))) *
        Math.exp(
            -0.5 * ((x - mu) / sigma) ** 2
        )
    );
}

function probability(pdf, min, max) {

    const dx = 0.01;

    let area = 0;

    for (let x = min; x < max; x += dx) {
        area += pdf(x) * dx;
    }

    return area;
}

function erf(x) {

    let sign = x >= 0 ? 1 : -1;
    x = Math.abs(x);

    const a1 = 0.254829592;
    const a2 = -0.284496736;
    const a3 = 1.421413741;
    const a4 = -1.453152027;
    const a5 = 1.061405429;
    const p = 0.3275911;

    let t = 1 / (1 + p * x);

    let y =
        1 -
        (((((a5 * t + a4) * t + a3)
            * t + a2)
            * t + a1)
            * t)
        * Math.exp(-x * x);

    return sign * y;
}

function normalCDF(x, mu, sigma) {

    return 0.5 * (
        1 +
        erf(
            (x - mu) /
            (sigma * Math.sqrt(2))
        )
    );
}

function updateDistribution() {

    const dist =
        document.getElementById("distribution").value;

    let xValues = [];
    let yValues = [];

    let pdf;

    let start;
    let end;

    if (dist === "uniform") {

        const a = Number(document.getElementById("a").value);
        const b = Number(document.getElementById("b").value);

        pdf = x => uniformPDF(x, a, b);

        start = a - 2;
        end = b + 2;
    }

    else if (dist === "triangular") {

        const a = Number(document.getElementById("a").value);
        const b = Number(document.getElementById("b").value);
        const c = Number(document.getElementById("c").value);

        pdf = x => triangularPDF(x, a, b, c);

        start = a - 2;
        end = b + 2;
    }

    else if (dist === "linear") {

        const a = Number(document.getElementById("a").value);
        const b = Number(document.getElementById("b").value);
        const dir =
            document.getElementById("direction").value;

        pdf = x => linearPDF(x, a, b, dir);

        start = a - 2;
        end = b + 2;
    }

    else if (dist === "piecewise") {

        const a = Number(document.getElementById("a").value);
        const b = Number(document.getElementById("b").value);
        const c = Number(document.getElementById("c").value);

        pdf = x => piecewisePDF(x, a, b, c);

        start = a - 2;
        end = c + 2;
    }

    else {

        const mu =
            Number(document.getElementById("mu").value);

        const sigma =
            Number(document.getElementById("sigma").value);

        pdf = x => normalPDF(x, mu, sigma);

        start = mu - 4 * sigma;
        end = mu + 4 * sigma;
    }

    for (let x = start; x <= end; x += 0.1) {

        xValues.push(Number(x.toFixed(2)));
        yValues.push(pdf(x));
    }

    drawPDF(xValues, yValues);

    calculateProbability(pdf);
}

function calculateProbability(pdf) {

    const type =
        document.getElementById("probType").value;

    const a =
        Number(document.getElementById("boundA").value);

    const b =
        Number(document.getElementById("boundB").value);

    let result = 0;

    if (type === "below") {

        result =
            probability(pdf, -100, a);
    }

    else if (type === "above") {

        result =
            probability(pdf, a, 100);
    }

    else {

        result =
            probability(pdf, a, b);
    }

    document.getElementById(
        "probabilityOutput"
    ).innerText =
        "Probability = " +
        result.toFixed(4);
}

function drawPDF(xValues, yValues) {

    const ctx =
        document.getElementById("pdfChart");

    if (pdfChart)
        pdfChart.destroy();

    pdfChart = new Chart(ctx, {

        type: "line",

        data: {

            labels: xValues,

            datasets: [{
                label: "PDF",
                data: yValues,
                borderWidth: 2,
                fill: false
            }]
        }
    });
}

function loadData() {

    const text =
        document.getElementById("dataInput").value;

    uploadedData =
        text
        .split(",")
        .map(Number)
        .filter(x => !isNaN(x));

    alert(
        uploadedData.length +
        " values loaded."
    );
}

function fitDistribution() {

    if (uploadedData.length === 0) return;

    const fit =
        document.getElementById("fitDistribution").value;

    const min =
        Math.min(...uploadedData);

    const max =
        Math.max(...uploadedData);

    const mean =
        uploadedData.reduce((a, b) => a + b, 0)
        / uploadedData.length;

    const variance =
        uploadedData.reduce(
            (s, x) => s + (x - mean) ** 2,
            0
        ) / uploadedData.length;

    const sd =
        Math.sqrt(variance);

    let result = "";

    if (fit === "uniform") {

        result =
            `a=${min.toFixed(2)},
             b=${max.toFixed(2)}`;
    }

    else if (fit === "triangular") {

        result =
            `a=${min.toFixed(2)},
             b=${max.toFixed(2)},
             mode≈${mean.toFixed(2)}`;
    }

    else if (fit === "normal") {

        result =
            `μ=${mean.toFixed(2)},
             σ=${sd.toFixed(2)}`;
    }

    else {

        result =
            "Model estimated.";
    }

    document.getElementById(
        "fitResults"
    ).innerHTML = result;

    drawHistogram();
}

function drawHistogram() {

    const bins = 10;

    const min =
        Math.min(...uploadedData);

    const max =
        Math.max(...uploadedData);

    const width =
        (max - min) / bins;

    let freq =
        new Array(bins).fill(0);

    uploadedData.forEach(value => {

        let index =
            Math.floor(
                (value - min) / width
            );

        if (index >= bins)
            index = bins - 1;

        freq[index]++;
    });

    const labels = [];

    for (let i = 0; i < bins; i++) {

        labels.push(
            (min + i * width).toFixed(1)
        );
    }

    const ctx =
        document.getElementById(
            "histogramChart"
        );

    if (histogramChart)
        histogramChart.destroy();

    histogramChart =
        new Chart(ctx, {

            type: "bar",

            data: {

                labels,

                datasets: [{
                    label: "Histogram",
                    data: freq
                }]
            }
        });
}