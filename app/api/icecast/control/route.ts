import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { action, mount } = await request.json()

    if (!action) {
      return NextResponse.json({ error: "Action required" }, { status: 400 })
    }

    // Mock Icecast control actions - in production, this would send commands to Icecast server
    switch (action) {
      case "start_source":
        console.log(`Starting source: ${mount}`)
        return NextResponse.json({ success: true, message: `Source ${mount} started` })

      case "stop_source":
        console.log(`Stopping source: ${mount}`)
        return NextResponse.json({ success: true, message: `Source ${mount} stopped` })

      case "skip_track":
        console.log(`Skipping track on: ${mount}`)
        return NextResponse.json({ success: true, message: "Track skipped" })

      case "reload_config":
        console.log("Reloading Icecast configuration")
        return NextResponse.json({ success: true, message: "Configuration reloaded" })

      default:
        return NextResponse.json({ error: "Unknown action" }, { status: 400 })
    }
  } catch (error) {
    console.error("Icecast control error:", error)
    return NextResponse.json({ error: "Control action failed" }, { status: 500 })
  }
}
