const DATA_URL =
  "https://raw.githubusercontent.com/freeCodeCamp/ProjectReferenceData/master/GDP-data.json";

const dimensions = {
  width: 850,
  height: 450,
  padding: 55
};

// 1. Lienzo SVG y el cuadro flotante (tooltip)
const canvas = d3
  .select("#chart")
  .append("svg")
  .attr("width", dimensions.width)
  .attr("height", dimensions.height);

const infoBox = d3
  .select("body")
  .append("div")
  .attr("id", "tooltip");

// 2. Obtener y procesar dataset
fetch(DATA_URL)
  .then((response) => response.json())
  .then((payload) => {
    const records = payload.data; // Array de pares ["YYYY-MM-DD", valor_pbi]
    const parsedDates = records.map((row) => new Date(row[0]));
    const gdpValues = records.map((row) => row[1]);

    // 3. Definir escalas 
    const xScale = d3
      .scaleTime()
      .domain([d3.min(parsedDates), d3.max(parsedDates)])
      .range([dimensions.padding, dimensions.width - dimensions.padding]);

    const yScale = d3
      .scaleLinear()
      .domain([0, d3.max(gdpValues)])
      .range([dimensions.height - dimensions.padding, dimensions.padding]);

    // 4. Dibujar ejes X e Y con los IDs de freeCodeCamp
    const xAxis = d3.axisBottom(xScale);
    const yAxis = d3.axisLeft(yScale);

    canvas
      .append("g")
      .attr("id", "x-axis")
      .attr("transform", `translate(0, ${dimensions.height - dimensions.padding})`)
      .call(xAxis);

    canvas
      .append("g")
      .attr("id", "y-axis")
      .attr("transform", `translate(${dimensions.padding}, 0)`)
      .call(yAxis);

    // 5. Dibujar las barras 
    const singleBarWidth =
      (dimensions.width - 2 * dimensions.padding) / records.length;

    canvas
      .selectAll("rect")
      .data(records)
      .enter()
      .append("rect")
      .attr("class", "bar")
      .attr("data-date", (d) => d[0])
      .attr("data-gdp", (d) => d[1])
      .attr("x", (d, i) => xScale(parsedDates[i]))
      .attr("y", (d) => yScale(d[1]))
      .attr("width", singleBarWidth)
      .attr("height", (d) => dimensions.height - dimensions.padding - yScale(d[1]))
      // 6. Tooltip al pasar el mouse
      .on("mouseover", (event, d) => {
        infoBox
          .style("opacity", 1)
          .style("left", `${event.pageX + 12}px`)
          .style("top", `${event.pageY - 35}px`)
          .attr("data-date", d[0])
          .html(`<strong>Fecha:</strong> ${d[0]}<br><strong>PBI:</strong> $${d[1]}B`);
      })
      .on("mouseout", () => {
        infoBox.style("opacity", 0);
      });
  });
