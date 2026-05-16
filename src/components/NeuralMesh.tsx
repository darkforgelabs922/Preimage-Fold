import { useEffect, useRef } from "react";
import * as d3 from "d3";

interface Node extends d3.SimulationNodeDatum {
  id: string;
  group: number;
}

interface Link extends d3.SimulationLinkDatum<Node> {
  value: number;
}

export function NeuralMesh({ width, height, active = false, overdrive = 1 }: { width: number; height: number; active?: boolean; overdrive?: number }) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || width <= 0 || height <= 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const nodes: Node[] = Array.from({ length: 24 }, (_, i) => ({ id: `${i}`, group: 1 }));
    const links: Link[] = [];

    for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
            if (Math.random() > 0.88) {
                links.push({ source: nodes[i].id, target: nodes[j].id, value: 1 });
            }
        }
    }

    const simulation = d3.forceSimulation<Node>(nodes)
      .force("link", d3.forceLink<Node, Link>(links).id(d => d.id).distance(40 / overdrive))
      .force("charge", d3.forceManyBody().strength(-30 * overdrive))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("x", d3.forceX(width / 2).strength(0.1 * overdrive))
      .force("y", d3.forceY(height / 2).strength(0.1 * overdrive));

    const link = svg.append("g")
      .attr("stroke", active ? "#F27D26" : "#444")
      .attr("stroke-opacity", 0.3)
      .selectAll("line")
      .data(links)
      .join("line")
      .attr("stroke-width", 0.7);

    const node = svg.append("g")
      .selectAll("circle")
      .data(nodes)
      .join("circle")
      .attr("r", 1.5)
      .attr("fill", active ? "#F27D26" : "#333")
      .attr("stroke", "#000")
      .attr("stroke-width", 0.3);

    simulation.on("tick", () => {
      link
        .attr("x1", d => (d.source as any).x)
        .attr("y1", d => (d.source as any).y)
        .attr("x2", d => (d.target as any).x)
        .attr("y2", d => (d.target as any).y);

      node
        .attr("cx", d => d.x!)
        .attr("cy", d => d.y!);
    });

    if (active) {
        simulation.alphaTarget(0.3 + (overdrive - 1) * 0.1).restart();
    }

    return () => simulation.stop();
  }, [width, height, active, overdrive]);

  return (
    <svg 
      ref={svgRef} 
      width={width} 
      height={height} 
      className="opacity-60 overflow-visible"
    />
  );
}
