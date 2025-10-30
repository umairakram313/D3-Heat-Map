const dataURL = 'https://raw.githubusercontent.com/freeCodeCamp/ProjectReferenceData/master/global-temperature.json';


// Load and process the data
d3.json(dataURL).then(function(data) {
    // Extract data
  const width = 1200;
const height = 600;
const padding = 80;
    const baseTemperature = data.baseTemperature;
    const monthlyVariance = data.monthlyVariance;

    // Create the heatmap
    const svg = d3.select("#heatmap")
        .attr("width", width)
        .attr("height", height);

    const xScale = d3.scaleLinear()
        .domain([d3.min(monthlyVariance, d => d.year), d3.max(monthlyVariance, d => d.year)])
        .range([padding, width - padding]);

    const yScale = d3.scaleBand()
        .domain(d3.range(1, 13))
        .range([padding, height - padding]);
  
  const colorScale = d3.scaleQuantize()
  .domain([d3.min(monthlyVariance, d => d.variance + baseTemperature), d3.max(monthlyVariance, d => d.variance + baseTemperature)])
  .range(d3.schemeRdYlBu[11]);
  
  const monthNames = [
        "January", "February", "March", "April", "May", "June", "July",
        "August", "September", "October", "November", "December"
    ];
  
  
  
  const xAxis = d3.axisBottom(xScale).tickFormat(d3.format("d"));
  const yAxis = d3.axisLeft(yScale).tickFormat(d => monthNames[d - 1]);
  
  
  
  svg.append("g")
  .attr("transform", `translate(0, ${height-padding})`)
  .call(xAxis)
  .attr("id", "x-axis");
  
  svg.append("g")
  .attr("transform", `translate(${padding}, 0)`)
  .call(yAxis)
  .attr("id", "y-axis");
  
  svg.selectAll("rect")
  .data(monthlyVariance)
  .enter()
  .append("rect")
  .attr("class", "cell")
  .attr("x", d => xScale(d.year))
  .attr("y", d => yScale(d.month))
  .attr("width", width / (d3.max(monthlyVariance, d => d.year) - d3.min(monthlyVariance, d => d.year)))
  .attr("height", yScale.bandwidth())
  .attr("data-month", d => d.month)
  .attr("data-year", d => d.year)
  .attr("data-temp", d => d.variance + baseTemperature)
  .attr("fill", d => colorScale(baseTemperature + d.variance))
  .on("mouseover", (event, d) => {
    const tooltip= d3.select("#tooltip")
    .style("left", (event.pageX + 15) + "px")
    .style("top", (event.pageY - 30) + "px")
    .style("display", "block");
    
    tooltip.html(`${monthNames[d.month-1]} ${d.year} <br> Variance: ${d.variance.toFixed(2)} <br> Temperature: ${(d.variance + baseTemperature).toFixed(2)}`);
  })
  .on("mouseout", () =>{
    const tooltip = d3.select("#tooltip")
    .style("display", "none");
  });
  
  const legendSvg = d3.select("#legend")
        .attr("width", 300)
        .attr("height", 40);

    const legendWidth = 300;
    const legendHeight = 20;

    const legendScale = d3.scaleLinear()
        .domain([d3.min(monthlyVariance, d => baseTemperature + d.variance), d3.max(monthlyVariance, d => baseTemperature + d.variance)])
        .range([0, legendWidth]);

    const legendAxis = d3.axisBottom(legendScale)
        

    legendSvg.append("g")
        .attr("id", "legend-axis")
        .attr("transform", "translate(10,20)")
        .call(legendAxis);

    const legendColors = colorScale.range();
    const legendRectWidth = legendWidth / legendColors.length;

    legendSvg.selectAll("rect")
        .data(legendColors)
        .enter()
        .append("rect")
        .attr("x", (d, i) => i * legendRectWidth +10)
        .attr("y", 0)
        .attr("width", legendRectWidth)
        .attr("height", legendHeight)
        .style("fill", d => d);
});