// Repeat Offenders by Sport - D3 bar chart

d3.csv("Intramural_Clean.csv").then(data => {

    // Keep forfeited games (Yes or Possible)
    const forfeited = data.filter(d =>
        d.Forfeit === "Yes" || d.Forfeit === "Possible"
    );

    // Build a list of losing teams from those games
    const losses = [];
    forfeited.forEach(d => {
        if (d["Home Result"] === "L") losses.push(d["Home Team"]);
        if (d["Away Result"] === "L") losses.push(d["Away Team"]);
    });

    // Count forfeits per team
    const teamCounts = d3.rollup(
        losses,
        v => v.length,
        d => d
    );

    // Keep only teams with more than 1 forfeit
    const repeatOffenders = Array.from(teamCounts)
        .filter(([team, count]) => count > 1)
        .map(([team]) => team);

    // For each repeat offender, figure out which sports they play
    const offendersSport = {};
    repeatOffenders.forEach(team => {
        const sports = data
            .filter(d => d["Home Team"] === team || d["Away Team"] === team)
            .map(d => d.Sport);
        offendersSport[team] = Array.from(new Set(sports));
    });

    // Count how many repeat-offender teams each sport has
    const sportCounts = {};
    Object.values(offendersSport).forEach(sports => {
        sports.forEach(sport => {
            sportCounts[sport] = (sportCounts[sport] || 0) + 1;
        });
    });

    // Convert to array and sort descending
    const dataset = Object.entries(sportCounts)
        .map(([Sport, Count]) => ({ Sport, Count }))
        .sort((a, b) => d3.descending(a.Count, b.Count));

    // -D3 Setup

    const margin = { top: 20, right: 30, bottom: 80, left: 100 },
          width  = 850 - margin.left - margin.right,
          height = 450 - margin.top - margin.bottom;

    const svg = d3.select("#chart")
        .attr("width",  width  + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom)
        .append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    // Scales
    const x = d3.scaleBand()
        .domain(dataset.map(d => d.Sport))
        .range([0, width])
        .padding(0.25);

    const y = d3.scaleLinear()
        .domain([0, d3.max(dataset, d => d.Count)]).nice()
        .range([height, 0]);

    // Axes
    svg.append("g")
    .attr("class", "axis")
    .attr("transform", `translate(0, ${height})`)
    .call(d3.axisBottom(x))
    .selectAll("text")
    .style("fill", "#000")
    .style("font-size", "12px")
    .attr("transform", "rotate(-35)")
    .style("text-anchor", "end");

    svg.append("g")
        .attr("class", "axis")
        .call(d3.axisLeft(y))
        .selectAll("text")
        .style("fill", "#000")
        .style("font-size", "12px");
        
    svg.selectAll(".axis path, .axis line")
    .style("stroke", "#000");



    // Bars (solid black)
    svg.selectAll(".bar")
        .data(dataset)
        .enter()
        .append("rect")
        .attr("class", "bar")
        .attr("x", d => x(d.Sport))
        .attr("y", d => y(d.Count))
        .attr("width", x.bandwidth())
        .attr("height", d => height - y(d.Count))
        .attr("fill", "#000000")
        .attr("opacity", 1)
        .attr("rx", 3);  // slight rounded corners

});
