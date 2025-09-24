import { type NextRequest, NextResponse } from "next/server"

// Mock Icecast server status - in production, this would connect to actual Icecast server
export async function GET(request: NextRequest) {
  try {
    // Simulate Icecast server status
    const mockStatus = {
      server: {
        host: "localhost",
        port: 8000,
        status: "online",
        version: "Icecast 2.4.4",
        uptime: Math.floor(Date.now() / 1000) - 86400, // 1 day ago
      },
      sources: [
        {
          mount: "/live",
          status: "connected",
          listeners: Math.floor(Math.random() * 500) + 50,
          peak_listeners: 342,
          bitrate: 128,
          format: "MP3",
          title: "Current Song - Artist Name",
          description: "Live Stream",
          genre: "Various",
          url: "http://localhost:8000/live",
          connected_time: Math.floor(Date.now() / 1000) - 3600, // 1 hour ago
        },
        {
          mount: "/autodj",
          status: "connected",
          listeners: Math.floor(Math.random() * 200) + 20,
          peak_listeners: 189,
          bitrate: 128,
          format: "MP3",
          title: "AutoDJ - Random Track",
          description: "Automated Playlist",
          genre: "Various",
          url: "http://localhost:8000/autodj",
          connected_time: Math.floor(Date.now() / 1000) - 7200, // 2 hours ago
        },
      ],
      stats: {
        total_listeners: 0,
        peak_listeners: 342,
        sources: 2,
        clients: 0,
        connections: 1247,
        file_connections: 0,
        listener_connections: 0,
        source_connections: 2,
      },
    }

    // Calculate total listeners
    mockStatus.stats.total_listeners = mockStatus.sources.reduce((sum, source) => sum + source.listeners, 0)

    return NextResponse.json(mockStatus)
  } catch (error) {
    console.error("Icecast status error:", error)
    return NextResponse.json({ error: "Failed to get server status" }, { status: 500 })
  }
}
