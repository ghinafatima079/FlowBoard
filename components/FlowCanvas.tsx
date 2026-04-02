"use client";

import React, { useCallback, useState } from "react";
import { flowToJson } from "@/lib/flowToJson";
import ReactFlow, {
    addEdge,
    Background,
    Controls,
    MiniMap,
    Connection,
    Edge,
    Node,
    useNodesState,
    useEdgesState,
} from "reactflow";
import "reactflow/dist/style.css";

let id = 0;
const getId = () => `node_${id++}`;

export default function FlowCanvas() {
    const [nodes, setNodes, onNodesChange] = useNodesState([]);
    const [edges, setEdges, onEdgesChange] = useEdgesState([]);

    const addNode = (type: "screen" | "event" | "condition") => {
        const label = prompt(`Enter ${type} name`);
        if (!label) return;

        const newNode: Node = {
            id: getId(),
            position: { x: Math.random() * 300, y: Math.random() * 300 },
            data: { label, type },
            style: {
                background: "#1f2937", // dark gray
                color: "#ffffff",
                border: "1px solid #4b5563",
                padding: "10px",
                borderRadius: "8px",
                fontSize: "14px",
            },
        };

        setNodes((nds) => [...nds, newNode]);
    };

    const onConnect = useCallback((params: Connection) => {
        if (!params.source || !params.target) return;

        const label = prompt("Enter edge label (optional)");

        const newEdge: Edge = {
            ...params,
            source: params.source,
            target: params.target,
            id: `edge_${Math.random()}`,
            label: label || "",
            style: { stroke: "#ffffff" },
            labelStyle: {
                fill: "#490cc4",
                fontSize: 12,
                background: "#000000",
            },
        };

        setEdges((eds) => addEdge(newEdge, eds));
    }, []);

    const [plan, setPlan] = useState("");

    return (
        <div className="w-full h-screen flex flex-col">
            <div className="p-4 flex gap-2 bg-white border-b">
                <button className="px-3 py-1 bg-black text-white rounded" onClick={() => addNode("screen")}>
                    + Screen
                </button>
                <button className="px-3 py-1 bg-black text-white rounded" onClick={() => addNode("event")}>
                    + Event
                </button>
                <button className="px-3 py-1 bg-black text-white rounded" onClick={() => addNode("condition")}>
                    + Condition
                </button>

                <button
                    className="px-3 py-1 bg-blue-600 text-white rounded"
                    onClick={() => {
                        const json = flowToJson(nodes, edges);
                        console.log(json);
                        alert("Check console for JSON");
                    }}
                >
                    Generate JSON
                </button>

                <button
                    className="px-3 py-1 bg-green-600 text-white rounded"
                    onClick={async () => {
                        console.log("CLICKED"); // 👈 add this

                        const json = flowToJson(nodes, edges);

                        const res = await fetch("/api/generate-plan", {
                            method: "POST",
                            body: JSON.stringify(json),
                        });

                        const data = await res.json();
                        setPlan(data.result);
                    }}
                >
                    Generate Plan (AI)
                </button>
            </div>

            <div className="flex-1">
                <ReactFlow
                    nodes={nodes}
                    edges={edges}
                    onNodesChange={onNodesChange}
                    onEdgesChange={onEdgesChange}
                    onConnect={onConnect}
                >
                    <MiniMap />
                    <Controls />
                    <Background color="#444" gap={16} />
                </ReactFlow>

            </div>
            <div className="p-4 bg-black text-white h-64 overflow-y-scroll">
                <pre className="text-sm whitespace-pre-wrap">{plan}</pre>
            </div>
        </div>
    );
}