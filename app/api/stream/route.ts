import { type NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@/lib/supabase/server"

// Mock streaming server functionality
class StreamingServer {
  private streams: Map<string, any> = new Map()

  startStream(config: any) {
    // In a real implementation, this would start an actual streaming server
    // using libraries like node-media-server or similar
    const streamId = `stream_${config.port}`
    this.streams.set(streamId, {
      ...config,
      isActive: true,
      startTime: new Date(),
      listeners: [],
    })
    return streamId
  }

  stopStream(streamId: string) {
    const stream = this.streams.get(streamId)
    if (stream) {
      stream.isActive = false
      this.streams.set(streamId, stream)
    }
  }

  getStreamStatus(streamId: string) {
    return this.streams.get(streamId)
  }

  addListener(streamId: string, listenerId: string) {
    const stream = this.streams.get(streamId)
    if (stream) {
      stream.listeners.push({
        id: listenerId,
        connectedAt: new Date(),
        userAgent: "Web Player",
      })
      this.streams.set(streamId, stream)
    }
  }

  removeListener(streamId: string, listenerId: string) {
    const stream = this.streams.get(streamId)
    if (stream) {
      stream.listeners = stream.listeners.filter((l: any) => l.id !== listenerId)
      this.streams.set(streamId, stream)
    }
  }
}

const streamingServer = new StreamingServer()

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const action = searchParams.get("action")
  const streamId = searchParams.get("streamId")

  try {
    const supabase = createServerClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    switch (action) {
      case "status":
        if (streamId) {
          const status = streamingServer.getStreamStatus(streamId)
          return NextResponse.json({ status })
        }
        break

      case "listeners":
        if (streamId) {
          const stream = streamingServer.getStreamStatus(streamId)
          return NextResponse.json({
            listeners: stream?.listeners || [],
            count: stream?.listeners?.length || 0,
          })
        }
        break

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 })
    }
  } catch (error) {
    console.error("Stream API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = createServerClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { action, config, streamId, listenerId } = body

    switch (action) {
      case "start":
        const newStreamId = streamingServer.startStream(config)

        // Save stream config to database
        const { error: insertError } = await supabase.from("streams").insert({
          user_id: user.id,
          name: config.name,
          port: config.port,
          bitrate: config.bitrate,
          format: config.format,
          max_listeners: config.maxListeners,
          is_active: true,
        })

        if (insertError) {
          console.error("Database error:", insertError)
        }

        return NextResponse.json({ streamId: newStreamId, success: true })

      case "stop":
        streamingServer.stopStream(streamId)

        // Update database
        await supabase
          .from("streams")
          .update({ is_active: false })
          .eq("user_id", user.id)
          .eq("port", streamId.split("_")[1])

        return NextResponse.json({ success: true })

      case "connect":
        streamingServer.addListener(streamId, listenerId)

        // Log listener connection
        await supabase.from("listener_sessions").insert({
          stream_id: streamId,
          listener_id: listenerId,
          connected_at: new Date().toISOString(),
          user_agent: request.headers.get("user-agent") || "Unknown",
        })

        return NextResponse.json({ success: true })

      case "disconnect":
        streamingServer.removeListener(streamId, listenerId)

        // Update listener session
        await supabase
          .from("listener_sessions")
          .update({ disconnected_at: new Date().toISOString() })
          .eq("stream_id", streamId)
          .eq("listener_id", listenerId)
          .is("disconnected_at", null)

        return NextResponse.json({ success: true })

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 })
    }
  } catch (error) {
    console.error("Stream API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
