import React, { useEffect, useRef, useState } from "react";
import {
  Activity, Users, Hospital, TrendingUp, Eye,
  ShieldAlert, Calendar, Clock, AlertTriangle,
  CheckCircle2, Database, Server, Zap, BarChart3,
  PieChart, Network, ArrowRight, ChevronRight, RefreshCw,
  Filter, Download, Search, Shield, Hash
} from 'lucide-react';
import * as d3 from 'd3';
import StatCard from './stat-card.tsx';
import SystemNotifications from './system-notifications.tsx';

// ==================== D3.JS VISUALIZATIONS ====================

const GradientLineChart: React.FC = () => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [tooltip, setTooltip] = useState({ visible: false, x: 0, y: 0, value: 0, date: '' });

  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    const width = svg.node()?.getBoundingClientRect().width || 800;
    const height = 400;
    const margin = { top: 40, right: 40, bottom: 60, left: 60 };

    // Clear previous content
    svg.selectAll('*').remove();

    // Define data
    const data = Array.from({ length: 30 }, (_, i) => ({
      date: new Date(Date.now() - (30 - i) * 24 * 60 * 60 * 1000),
      value: Math.floor(Math.random() * 100) + 50,
      activeUsers: Math.floor(Math.random() * 50) + 20,
      revenue: Math.floor(Math.random() * 5000) + 1000
    }));

    // Scales
    const xScale = d3.scaleTime()
      .domain(d3.extent(data, d => d.date) as [Date, Date])
      .range([margin.left, width - margin.right]);

    const yScale = d3.scaleLinear()
      .domain([0, d3.max(data, d => d.value) || 100])
      .range([height - margin.bottom, margin.top]);

    const yScale2 = d3.scaleLinear()
      .domain([0, d3.max(data, d => d.activeUsers) || 100])
      .range([height - margin.bottom, margin.top]);

    // Define line generators
    const line1 = d3.line<{ date: Date, value: number }>()
      .x(d => xScale(d.date))
      .y(d => yScale(d.value))
      .curve(d3.curveBasis);

    const line2 = d3.line<{ date: Date, activeUsers: number }>()
      .x(d => xScale(d.date))
      .y(d => yScale2(d.activeUsers))
      .curve(d3.curveBasis);

    // Create gradient
    const gradient = svg.append('defs')
      .append('linearGradient')
      .attr('id', 'line-gradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '0%')
      .attr('y2', '100%');

    gradient.append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#6366f1')
      .attr('stop-opacity', 0.8);

    gradient.append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#8b5cf6')
      .attr('stop-opacity', 0.3);

    const gradient2 = svg.append('defs')
      .append('linearGradient')
      .attr('id', 'line-gradient-2')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '0%')
      .attr('y2', '100%');

    gradient2.append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#10b981')
      .attr('stop-opacity', 0.8);

    gradient2.append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#34d399')
      .attr('stop-opacity', 0.3);

    // Grid lines
    const xAxisGrid = d3.axisBottom(xScale)
      .ticks(8)
      .tickSize(-height + margin.top + margin.bottom)
      .tickFormat(() => '');

    const yAxisGrid = d3.axisLeft(yScale)
      .ticks(5)
      .tickSize(-width + margin.left + margin.right)
      .tickFormat(() => '');

    svg.append('g')
      .attr('class', 'grid')
      .attr('transform', `translate(0,${height - margin.bottom})`)
      .call(xAxisGrid)
      .call(g => g.selectAll('.tick line').attr('stroke', 'rgba(226, 232, 240, 0.3)'))
      .call(g => g.select('.domain').remove());

    svg.append('g')
      .attr('class', 'grid')
      .attr('transform', `translate(${margin.left},0)`)
      .call(yAxisGrid)
      .call(g => g.selectAll('.tick line').attr('stroke', 'rgba(226, 232, 240, 0.3)'))
      .call(g => g.select('.domain').remove());

    // Area under the line
    const area1 = d3.area<{ date: Date, value: number }>()
      .x(d => xScale(d.date))
      .y0(height - margin.bottom)
      .y1(d => yScale(d.value))
      .curve(d3.curveBasis);

    svg.append('path')
      .datum(data)
      .attr('fill', 'url(#line-gradient)')
      .attr('d', area1)
      .attr('opacity', 0.4);

    const area2 = d3.area<{ date: Date, activeUsers: number }>()
      .x(d => xScale(d.date))
      .y0(height - margin.bottom)
      .y1(d => yScale2(d.activeUsers))
      .curve(d3.curveBasis);

    svg.append('path')
      .datum(data)
      .attr('fill', 'url(#line-gradient-2)')
      .attr('d', area2)
      .attr('opacity', 0.3);

    // Lines
    svg.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', 'url(#line-gradient)')
      .attr('stroke-width', 3)
      .attr('stroke-linecap', 'round')
      .attr('stroke-linejoin', 'round')
      .attr('d', line1)
      .attr('filter', 'url(#glow)');

    svg.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', 'url(#line-gradient-2)')
      .attr('stroke-width', 3)
      .attr('stroke-linecap', 'round')
      .attr('stroke-linejoin', 'round')
      .attr('d', line2)
      .attr('filter', 'url(#glow)');

    // Points
    svg.selectAll('.point')
      .data(data)
      .enter()
      .append('circle')
      .attr('class', 'point')
      .attr('cx', d => xScale(d.date))
      .attr('cy', d => yScale(d.value))
      .attr('r', 4)
      .attr('fill', '#6366f1')
      .attr('stroke', '#8b5cf6')
      .attr('stroke-width', 2)
      .on('mouseover', (event, d) => {
        setTooltip({
          visible: true,
          x: event.clientX,
          y: event.clientY,
          value: d.value,
          date: d.date.toLocaleDateString()
        });
      })
      .on('mouseout', () => setTooltip({ ...tooltip, visible: false }));

    svg.selectAll('.point2')
      .data(data)
      .enter()
      .append('circle')
      .attr('class', 'point2')
      .attr('cx', d => xScale(d.date))
      .attr('cy', d => yScale2(d.activeUsers))
      .attr('r', 4)
      .attr('fill', '#10b981')
      .attr('stroke', '#34d399')
      .attr('stroke-width', 2)
      .on('mouseover', (event, d) => {
        setTooltip({
          visible: true,
          x: event.clientX,
          y: event.clientY,
          value: d.activeUsers,
          date: d.date.toLocaleDateString()
        });
      })
      .on('mouseout', () => setTooltip({ ...tooltip, visible: false }));

    // Axes
    const xAxis = d3.axisBottom(xScale)
      .ticks(8)
      .tickFormat(d3.timeFormat('%b %d'));

    const yAxis = d3.axisLeft(yScale)
      .ticks(5);

    const yAxis2 = d3.axisRight(yScale2)
      .ticks(5)
      .tickFormat(d => `${d}`);

    svg.append('g')
      .attr('transform', `translate(0,${height - margin.bottom})`)
      .call(xAxis)
      .call(g => g.selectAll('.tick line').attr('stroke', 'rgba(226, 232, 240, 0.5)'))
      .call(g => g.select('.domain').attr('stroke', 'rgba(226, 232, 240, 0.5)'));

    svg.append('g')
      .attr('transform', `translate(${margin.left},0)`)
      .call(yAxis)
      .call(g => g.selectAll('.tick line').attr('stroke', 'rgba(226, 232, 240, 0.3)'))
      .call(g => g.select('.domain').attr('stroke', 'rgba(226, 232, 240, 0.5)'));

    svg.append('g')
      .attr('transform', `translate(${width - margin.right},0)`)
      .call(yAxis2)
      .call(g => g.selectAll('.tick line').attr('stroke', 'rgba(16, 185, 129, 0.3)'))
      .call(g => g.select('.domain').attr('stroke', 'rgba(16, 185, 129, 0.5)'));

    // Axis labels
    svg.append('text')
      .attr('x', width / 2)
      .attr('y', height - 20)
      .attr('text-anchor', 'middle')
      .attr('fill', '#94a3b8')
      .attr('font-size', '12px')
      .text('Date');

    svg.append('text')
      .attr('transform', 'rotate(-90)')
      .attr('x', -(height / 2))
      .attr('y', 20)
      .attr('text-anchor', 'middle')
      .attr('fill', '#94a3b8')
      .attr('font-size', '12px')
      .text('Activity Count');

    svg.append('text')
      .attr('transform', 'rotate(90)')
      .attr('x', height / 2)
      .attr('y', width - margin.right + 40)
      .attr('text-anchor', 'middle')
      .attr('fill', '#10b981')
      .attr('font-size', '12px')
      .text('Active Users');

    // Legend
    const legend = svg.append('g')
      .attr('transform', `translate(${width - 200}, ${margin.top + 20})`);

    legend.append('circle')
      .attr('cx', 0)
      .attr('cy', 0)
      .attr('r', 6)
      .attr('fill', '#6366f1');

    legend.append('text')
      .attr('x', 15)
      .attr('y', 4)
      .attr('fill', '#94a3b8')
      .attr('font-size', '12px')
      .text('Total Activity');

    legend.append('circle')
      .attr('cx', 0)
      .attr('cy', 25)
      .attr('r', 6)
      .attr('fill', '#10b981');

    legend.append('text')
      .attr('x', 15)
      .attr('y', 29)
      .attr('fill', '#94a3b8')
      .attr('font-size', '12px')
      .text('Active Users');

    // Glow filter
    const filter = svg.append('defs').append('filter')
      .attr('id', 'glow')
      .attr('x', '-50%')
      .attr('y', '-50%')
      .attr('width', '200%')
      .attr('height', '200%');

    filter.append('feGaussianBlur')
      .attr('stdDeviation', '2')
      .attr('result', 'coloredBlur');

    const feMerge = filter.append('feMerge');
    feMerge.append('feMergeNode').attr('in', 'coloredBlur');
    feMerge.append('feMergeNode').attr('in', 'SourceGraphic');

  }, []);

  return (
    <div className="relative">
      <svg ref={svgRef} width="100%" height="400" className="bg-gradient-to-br from-slate-50 to-blue-50/30 rounded-xl"></svg>
      {tooltip.visible && (
        <div
          className="absolute bg-white/95 backdrop-blur-sm border border-slate-200 rounded-xl shadow-2xl p-3 pointer-events-none animate-fade-in"
          style={{ left: tooltip.x + 10, top: tooltip.y - 50 }}
        >
          <p className="text-sm font-semibold text-slate-900">{tooltip.value}</p>
          <p className="text-xs text-slate-600 mt-1">{tooltip.date}</p>
        </div>
      )}
    </div>
  );
};

const AnimatedDonutChart: React.FC = () => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [hovered, setHovered] = useState<string | null>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    const width = 300;
    const height = 300;
    const radius = Math.min(width, height) / 2 - 40;

    svg.selectAll('*').remove();

    const data = [
      { name: 'Cardiology', value: 25, color: '#6366f1' },
      { name: 'Neurology', value: 20, color: '#10b981' },
      { name: 'Orthopedics', value: 18, color: '#f59e0b' },
      { name: 'Pediatrics', value: 15, color: '#ef4444' },
      { name: 'Emergency', value: 12, color: '#8b5cf6' },
      { name: 'Other', value: 10, color: '#3b82f6' }
    ];

    // Create pie
    const pie = d3.pie<{ name: string, value: number }>()
      .value(d => d.value)
      .sort(null);

    const arc = d3.arc<d3.PieArcDatum<{ name: string, value: number }>>()
      .innerRadius(radius * 0.6)
      .outerRadius(radius)
      .cornerRadius(8);

    const outerArc = d3.arc<d3.PieArcDatum<{ name: string, value: number }>>()
      .innerRadius(radius * 0.9)
      .outerRadius(radius * 0.9);

    const arcs = pie(data);

    // Create gradient for each slice
    const defs = svg.append('defs');
    data.forEach((d, i) => {
      const gradient = defs.append('linearGradient')
        .attr('id', `gradient-${i}`)
        .attr('x1', '0%')
        .attr('y1', '0%')
        .attr('x2', '100%')
        .attr('y2', '100%');

      gradient.append('stop')
        .attr('offset', '0%')
        .attr('stop-color', d.color)
        .attr('stop-opacity', 1);

      gradient.append('stop')
        .attr('offset', '100%')
        .attr('stop-color', d3.rgb(d.color).darker(0.3).toString())
        .attr('stop-opacity', 1);
    });

    // Center group
    const g = svg.append('g')
      .attr('transform', `translate(${width / 2}, ${height / 2})`);

    // Create slices with animation
    const slices = g.selectAll('path')
      .data(arcs)
      .enter()
      .append('path')
      .attr('d', arc)
      .attr('fill', (d, i) => `url(#gradient-${i})`)
      .attr('stroke', 'white')
      .attr('stroke-width', 2)
      .attr('opacity', 0.9)
      .on('mouseover', (event, d) => {
        setHovered(d.data.name);
        d3.select(event.currentTarget)
          .attr('stroke-width', 4)
          .attr('stroke', '#ffffff')
          .attr('opacity', 1);
      })
      .on('mouseout', (event) => {
        setHovered(null);
        d3.select(event.currentTarget)
          .attr('stroke-width', 2)
          .attr('opacity', 0.9);
      });

    // Animate slices
    slices.transition()
      .duration(1000)
      .attrTween('d', function (d) {
        const interpolate = d3.interpolate({ startAngle: 0, endAngle: 0 }, d);
        return function (t) {
          return arc(interpolate(t));
        };
      });

    // Labels
    const labels = g.selectAll('text')
      .data(arcs)
      .enter()
      .append('text')
      .attr('transform', d => `translate(${arc.centroid(d)})`)
      .attr('text-anchor', 'middle')
      .attr('fill', 'white')
      .attr('font-size', '11px')
      .attr('font-weight', 'bold')
      .attr('opacity', 0)
      .text(d => `${d.data.value}%`);

    // Animate labels
    labels.transition()
      .delay(500)
      .duration(500)
      .attr('opacity', 1);

    // Center text
    const centerGroup = g.append('g');

    centerGroup.append('circle')
      .attr('r', radius * 0.55)
      .attr('fill', 'rgba(255, 255, 255, 0.9)')
      .attr('stroke', 'rgba(226, 232, 240, 0.5)')
      .attr('stroke-width', 2);

    centerGroup.append('text')
      .attr('dy', '-0.5em')
      .attr('text-anchor', 'middle')
      .attr('fill', '#6366f1')
      .attr('font-size', '20px')
      .attr('font-weight', 'bold')
      .text('Departments');

    centerGroup.append('text')
      .attr('dy', '1.2em')
      .attr('text-anchor', 'middle')
      .attr('fill', '#94a3b8')
      .attr('font-size', '14px')
      .text('Distribution');

    // Legend
    const legend = svg.append('g')
      .attr('transform', `translate(${width / 2 + radius + 20}, ${height / 2 - 40})`);

    const legendItems = legend.selectAll('g')
      .data(data)
      .enter()
      .append('g')
      .attr('transform', (d, i) => `translate(0, ${i * 30})`);

    legendItems.append('rect')
      .attr('width', 16)
      .attr('height', 16)
      .attr('fill', (d, i) => `url(#gradient-${i})`)
      .attr('rx', 4)
      .attr('ry', 4);

    legendItems.append('text')
      .attr('x', 24)
      .attr('y', 12)
      .attr('fill', '#64748b')
      .attr('font-size', '12px')
      .text(d => d.name);

    legendItems.append('text')
      .attr('x', 120)
      .attr('y', 12)
      .attr('fill', '#94a3b8')
      .attr('font-size', '12px')
      .attr('text-anchor', 'end')
      .text(d => `${d.value}%`);

  }, []);

  return (
    <div className="relative bg-white/80 backdrop-blur-sm border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-2xl transition-all duration-300">
      <svg ref={svgRef} width="300" height="300"></svg>
      {hovered && (
        <div className="mt-4 text-center">
          <p className="text-sm font-semibold text-slate-900">{hovered}</p>
          <p className="text-xs text-slate-600">Hover over chart for details</p>
        </div>
      )}
    </div>
  );
};

const FlowDiagram: React.FC = () => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    const width = svg.node()?.getBoundingClientRect().width || 600;
    const height = 400;

    svg.selectAll('*').remove();

    // Nodes data
    const nodes = [
      { id: '1', name: 'Patient Registration', x: 100, y: 200, color: '#6366f1', icon: '👤' },
      { id: '2', name: 'Department Selection', x: 250, y: 150, color: '#10b981', icon: '🏥' },
      { id: '3', name: 'Doctor Assignment', x: 400, y: 100, color: '#f59e0b', icon: '👨‍⚕️' },
      { id: '4', name: 'Appointment Booking', x: 550, y: 150, color: '#ef4444', icon: '📅' },
      { id: '5', name: 'Payment Processing', x: 700, y: 200, color: '#8b5cf6', icon: '💳' },
      { id: '6', name: 'Confirmation', x: 850, y: 250, color: '#3b82f6', icon: '✅' }
    ];

    // Links data
    const links = [
      { source: '1', target: '2' },
      { source: '2', target: '3' },
      { source: '3', target: '4' },
      { source: '4', target: '5' },
      { source: '5', target: '6' }
    ];

    // Create gradient for links
    const defs = svg.append('defs');

    const gradient = defs.append('linearGradient')
      .attr('id', 'link-gradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '100%')
      .attr('y2', '0%');

    gradient.append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#6366f1')
      .attr('stop-opacity', 0.3);

    gradient.append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#8b5cf6')
      .attr('stop-opacity', 0.6);

    // Draw links with animation
    const linkGroup = svg.append('g');

    links.forEach((link, i) => {
      const sourceNode = nodes.find(n => n.id === link.source);
      const targetNode = nodes.find(n => n.id === link.target);

      if (sourceNode && targetNode) {
        const path = linkGroup.append('path')
          .attr('d', `M${sourceNode.x + 30},${sourceNode.y} L${targetNode.x - 30},${targetNode.y}`)
          .attr('fill', 'none')
          .attr('stroke', 'url(#link-gradient)')
          .attr('stroke-width', 3)
          .attr('stroke-dasharray', '10,5')
          .attr('opacity', 0.8)
          .attr('marker-end', 'url(#arrowhead)');

        // Animate dash offset
        path.transition()
          .delay(i * 300)
          .duration(1000)
          .attrTween('stroke-dashoffset', function () {
            const length = this.getTotalLength();
            return function (t) {
              return length * (1 - t);
            };
          });
      }
    });

    // Arrow marker
    defs.append('marker')
      .attr('id', 'arrowhead')
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', 10)
      .attr('refY', 0)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M0,-5L10,0L0,5')
      .attr('fill', '#6366f1');

    // Draw nodes with animation
    const nodeGroup = svg.append('g');

    nodes.forEach((node, i) => {
      const g = nodeGroup.append('g')
        .attr('transform', `translate(${node.x}, ${node.y})`)
        .on('mouseover', () => {
          g.select('circle').attr('r', 40);
          g.select('text').attr('font-size', '13px');
        })
        .on('mouseout', () => {
          g.select('circle').attr('r', 35);
          g.select('text').attr('font-size', '12px');
        });

      // Outer glow
      g.append('circle')
        .attr('r', 45)
        .attr('fill', node.color)
        .attr('opacity', 0.1);

      // Main circle
      g.append('circle')
        .attr('r', 35)
        .attr('fill', node.color)
        .attr('stroke', 'white')
        .attr('stroke-width', 3)
        .transition()
        .delay(i * 200)
        .duration(500)
        .attr('r', 35);

      // Icon
      g.append('text')
        .attr('y', 5)
        .attr('text-anchor', 'middle')
        .attr('font-size', '24px')
        .attr('fill', 'white')
        .text(node.icon);

      // Label
      g.append('text')
        .attr('y', 50)
        .attr('text-anchor', 'middle')
        .attr('font-size', '12px')
        .attr('fill', '#64748b')
        .attr('font-weight', '500')
        .text(node.name);
    });

    // Add animated pulse effect
    nodeGroup.selectAll('circle')
      .transition()
      .delay(1000)
      .duration(2000)
      .ease(d3.easeLinear)
      .attr('r', 40)
      .transition()
      .duration(1000)
      .attr('r', 35);

  }, []);

  return (
    <div className="bg-white/80 backdrop-blur-sm border border-slate-200 rounded-2xl p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
          <Network className="w-5 h-5 text-blue-600" />
          Patient Flow Process
        </h3>
        <span className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded-full">
          6 Steps
        </span>
      </div>
      <svg ref={svgRef} width="100%" height="400" className="overflow-visible"></svg>
    </div>
  );
};

// ==================== MAIN DASHBOARD ====================
export default function DashboardOverview() {
  const quickStats = [
    {
      label: "Pending Verifications",
      value: "23",
      change: "+5 today",
      icon: <Clock className="w-5 h-5" />,
      color: "text-amber-500",
      bgColor: "bg-amber-500/10",
      trend: "up" as const
    },
    {
      label: "Security Alerts",
      value: "8",
      change: "3 critical",
      icon: <AlertTriangle className="w-5 h-5" />,
      color: "text-red-500",
      bgColor: "bg-red-500/10",
      trend: "up" as const
    },
    {
      label: "Completed Tasks",
      value: "156",
      change: "+12 today",
      icon: <CheckCircle2 className="w-5 h-5" />,
      color: "text-green-500",
      bgColor: "bg-green-500/10",
      trend: "up" as const
    },
    {
      label: "Active Sessions",
      value: "42",
      change: "+8 this hour",
      icon: <Eye className="w-5 h-5" />,
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
      trend: "up" as const
    }
  ];

  const [recentActivities, setRecentActivities] = useState([]);
  const [blockchainStatus, setBlockchainStatus] = useState({ valid: true, message: 'Loading...' });
  const [auditStats, setAuditStats] = useState({ totalLogs: 0, uniqueUsers: 0 });
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ role: '', actionType: '', startDate: '', endDate: '' });

  // Initial fetch
  useEffect(() => {
    fetchAuditData();
    verifyBlockchainIntegrity();
  }, []);

  // Re-fetch when filters change
  useEffect(() => {
    fetchAuditData();
  }, [filters.role, filters.actionType]);

  const fetchAuditData = async () => {
    try {
      const token = localStorage.getItem('adminToken');

      // Check if token exists, if not, try to get one
      if (!token) {
        console.warn('No admin token found. Please login first.');
        return;
      }

      // Build query string with filters
      const queryParams = new URLSearchParams({
        limit: '10',
        ...(filters.role && { role: filters.role }),
        ...(filters.actionType && { actionType: filters.actionType })
      }).toString();

      // Fetch recent activities
      const recentResponse = await fetch(`/api/audit/recent?${queryParams}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!recentResponse.ok) {
        if (recentResponse.status === 401) {
          console.error('Authentication failed. Please login again.');
          localStorage.removeItem('adminToken');
          return;
        }
        throw new Error(`HTTP ${recentResponse.status}: ${recentResponse.statusText}`);
      }

      const recentData = await recentResponse.json();
      console.log('📝 Recent Audit Data:', recentData);

      if (recentData.success && Array.isArray(recentData.data)) {
        setRecentActivities(recentData.data.map((log: any) => {
          if (!log) return null;

          let userName = 'Unknown User';
          if (log.user_id) {
            if (typeof log.user_id === 'object') {
              userName = log.user_id.organizationName ||
                log.user_id.fullName ||
                (log.user_id.firstName && log.user_id.lastName ? `${log.user_id.firstName} ${log.user_id.lastName}` : null) ||
                log.user_id.name ||
                log.user_id.email ||
                `User ID: ${log.user_id._id || 'Unknown'}`;
            } else {
              userName = `User ID: ${log.user_id}`;
            }
          }

          return {
            time: formatTimeAgo(log.timestamp),
            action: `${log.action_type || 'UNKNOWN'} - ${log.role || 'UNKNOWN'}`,
            user: userName,
            status: getActionStatus(log.action_type),
            blockId: log.block_id,
            hash: (log.current_hash || '').substring(0, 8) + '...',
            ip: log.ip_address || '0.0.0.0'
          };
        }).filter(Boolean));
      }

      // Fetch audit statistics
      const statsResponse = await fetch('/api/audit/statistics', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!statsResponse.ok) {
        if (statsResponse.status === 401) {
          console.error('Authentication failed for statistics. Please login again.');
          localStorage.removeItem('adminToken');
          return;
        }
        throw new Error(`HTTP ${statsResponse.status}: ${statsResponse.statusText}`);
      }

      const statsData = await statsResponse.json();

      if (statsData.success) {
        setAuditStats(statsData.data);
      }
    } catch (error) {
      console.error('Error fetching audit data:', error);
    } finally {
      setLoading(false);
    }
  };

  const verifyBlockchainIntegrity = async () => {
    try {
      const token = localStorage.getItem('adminToken');

      if (!token) {
        console.warn('No admin token found for blockchain verification.');
        setBlockchainStatus({ valid: false, message: '❌ Authentication required' });
        return;
      }

      const response = await fetch('/api/audit/verify', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!response.ok) {
        if (response.status === 401) {
          console.error('Authentication failed for blockchain verification.');
          localStorage.removeItem('adminToken');
          setBlockchainStatus({ valid: false, message: '❌ Authentication required' });
          return;
        }
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();

      setBlockchainStatus({
        valid: data.success && data.data.valid,
        message: data.message || (data.data.valid ? '✅ Blockchain Integrity Verified' : '🚨 Blockchain Integrity Compromised')
      });
    } catch (error) {
      console.error('Error verifying blockchain:', error);
      setBlockchainStatus({ valid: false, message: '❌ Failed to verify blockchain' });
    }
  };

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const past = new Date(timestamp);
    const diffMs = now.getTime() - past.getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 60) return `${diffMins} min ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hours ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} days ago`;
  };

  const getActionStatus = (actionType: string) => {
    switch (actionType) {
      case 'LOGIN': return 'completed';
      case 'LOGOUT': return 'completed';
      case 'UPDATE': return 'pending';
      case 'DELETE': return 'warning';
      case 'CREATE': return 'completed';
      case 'MEDICAL_CONSULTATION': return 'completed';
      case 'ADMIN_ACTION': return 'warning';
      default: return 'completed';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-500 bg-green-500/10';
      case 'pending': return 'text-amber-500 bg-amber-500/10';
      case 'warning': return 'text-red-500 bg-red-500/10';
      default: return 'text-gray-500 bg-gray-500/10';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle2 size={14} />;
      case 'pending': return <Clock size={14} />;
      case 'warning': return <AlertTriangle size={14} />;
      default: return <Activity size={14} />;
    }
  };

  return (
    <div className="p-4 lg:p-6 space-y-6 bg-gradient-to-br from-slate-50 to-blue-50/30 min-h-screen">
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-600 bg-clip-text text-transparent">
            System Overview
          </h1>
          <p className="text-muted-foreground mt-2 text-base md:text-lg">Welcome back, Super Admin! Here's what's happening today.</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-white/80 backdrop-blur-sm border border-slate-200 rounded-lg hover:bg-white transition-colors">
            <Download className="w-4 h-4" />
            <span className="text-sm font-medium">Export Report</span>
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {quickStats.map((stat, index) => (
          <StatCard key={index} {...stat} />
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <GradientLineChart />
        <FlowDiagram />
      </div>

      {/* System Notifications */}
      <SystemNotifications />

      {/* Recent Activities with Audit Logs */}
      <div className="bg-white/80 backdrop-blur-sm border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-slate-900 flex items-center gap-2">
            <Activity className="w-5 h-5 text-indigo-600" />
            Recent Audit Activities
          </h2>
          <div className="flex items-center gap-2">
            <button
              onClick={verifyBlockchainIntegrity}
              className="group relative text-sm bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-4 py-2 rounded-xl font-semibold flex items-center gap-2 transition-all shadow-md hover:shadow-green-500/25 active:scale-95"
            >
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-pulse border-2 border-white"></div>
              <Shield className="w-4 h-4 group-hover:rotate-12 transition-transform" />
              Verify Blockchain
            </button>
            <button
              onClick={fetchAuditData}
              className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </button>
            <button className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1">
              View All <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Blockchain Status */}
        <div className={`mb-4 p-3 rounded-lg border ${blockchainStatus.valid ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
          <div className="flex items-center gap-2">
            <Hash className={`w-4 h-4 ${blockchainStatus.valid ? 'text-green-600' : 'text-red-600'}`} />
            <span className={`text-sm font-medium ${blockchainStatus.valid ? 'text-green-800' : 'text-red-800'}`}>
              {blockchainStatus.message}
            </span>
          </div>
        </div>

        {/* Audit Stats */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-blue-50 rounded-lg p-3">
            <div className="text-2xl font-bold text-blue-600">{auditStats.totalLogs}</div>
            <div className="text-sm text-blue-600">Total Audit Logs</div>
          </div>
          <div className="bg-purple-50 rounded-lg p-3">
            <div className="text-2xl font-bold text-purple-600">{auditStats.uniqueUsers}</div>
            <div className="text-sm text-purple-600">Unique Users</div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-2 mb-4">
          <select
            value={filters.role}
            onChange={(e) => setFilters({ ...filters, role: e.target.value })}
            className="text-sm border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Roles</option>
            <option value="PATIENT">Patient</option>
            <option value="DOCTOR">Doctor</option>
            <option value="SERVICE_PROVIDER">Service Provider</option>
            <option value="SUPER_ADMIN">Super Admin</option>
          </select>
          <select
            value={filters.actionType}
            onChange={(e) => setFilters({ ...filters, actionType: e.target.value })}
            className="text-sm border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Actions</option>
            <option value="LOGIN">Login</option>
            <option value="LOGOUT">Logout</option>
            <option value="UPDATE">Update</option>
            <option value="DELETE">Delete</option>
            <option value="CREATE">Create</option>
          </select>
        </div>

        {/* Activities List */}
        <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
          {loading ? (
            <div className="text-center py-8">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto text-blue-600 mb-2" />
              <p className="text-sm text-slate-600">Loading audit logs...</p>
            </div>
          ) : recentActivities.length > 0 ? (
            recentActivities.map((activity, index) => (
              <div
                key={index}
                className="group flex items-center gap-4 p-4 rounded-xl hover:bg-slate-50 transition-all border border-transparent hover:border-slate-200 hover:shadow-sm"
              >
                <div className={`p-3 rounded-xl ${getStatusColor(activity.status)} shadow-sm group-hover:scale-110 transition-transform`}>
                  {getStatusIcon(activity.status)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-slate-900">{activity.action}</p>
                    <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-500 font-mono border border-slate-200">
                      ID: #{activity.blockId}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 mt-0.5 font-medium">{activity.user}</p>
                  <div className="flex items-center gap-3 mt-1.5">
                    <div className="flex items-center gap-1 text-[11px] text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100">
                      <Hash className="w-3 h-3" />
                      <span className="font-mono">{activity.hash}</span>
                    </div>
                    <div className="flex items-center gap-1 text-[11px] text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-100">
                      <Network className="w-3 h-3" />
                      <span>{activity.ip}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">{activity.time}</p>
                  <span className={`inline-block px-2.5 py-1 text-[10px] rounded-full mt-2 font-bold uppercase tracking-tight ${getStatusColor(activity.status)} shadow-sm`}>
                    {activity.status}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8">
              <Database className="w-12 h-12 mx-auto text-slate-400 mb-2" />
              <p className="text-sm text-slate-600">No audit logs found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}