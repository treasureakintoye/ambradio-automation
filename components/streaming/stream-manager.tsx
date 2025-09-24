"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Radio, Settings, Users, Activity } from "lucide-react"

interface StreamConfig {
  id: string
  name: string
  port: number
  bitrate: number
  format: string
  maxListeners: number
  isActive: boolean
  currentListeners: number
}

export function StreamManager() {
  const [streams, setStreams] = useState<StreamConfig[]>([
    {
      id: "1",
      name: "Main Stream",
      port: 8000,
      bitrate: 128,
      format: "MP3",
      maxListeners: 100,
      isActive: true,
      currentListeners: 23,
    },
    {
      id: "2",
      name: "High Quality Stream",
      port: 8001,
      bitrate: 320,
      format: "MP3",
      maxListeners: 50,
      isActive: false,
      currentListeners: 0,
    },
  ])

  const [newStream, setNewStream] = useState({
    name: "",
    port: 8002,
    bitrate: 128,
    format: "MP3",
    maxListeners: 100,
  })

  const toggleStream = (streamId: string) => {
    setStreams(streams.map((stream) => (stream.id === streamId ? { ...stream, isActive: !stream.isActive } : stream)))
  }

  const addStream = () => {
    if (!newStream.name) return

    const stream: StreamConfig = {
      id: Date.now().toString(),
      ...newStream,
      isActive: false,
      currentListeners: 0,
    }

    setStreams([...streams, stream])
    setNewStream({
      name: "",
      port: newStream.port + 1,
      bitrate: 128,
      format: "MP3",
      maxListeners: 100,
    })
  }

  return (
    <div className="space-y-6">
      <Tabs defaultValue="streams" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="streams">Active Streams</TabsTrigger>
          <TabsTrigger value="config">Configuration</TabsTrigger>
          <TabsTrigger value="monitoring">Monitoring</TabsTrigger>
        </TabsList>

        <TabsContent value="streams" className="space-y-4">
          {streams.map((stream) => (
            <Card key={stream.id}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Radio className="h-5 w-5 text-primary" />
                    <div>
                      <CardTitle className="text-lg">{stream.name}</CardTitle>
                      <p className="text-sm text-muted-foreground">
                        Port {stream.port} • {stream.bitrate}kbps {stream.format}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={stream.isActive ? "default" : "secondary"}>
                      {stream.isActive ? "Active" : "Inactive"}
                    </Badge>
                    <Switch checked={stream.isActive} onCheckedChange={() => toggleStream(stream.id)} />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Current Listeners</p>
                    <p className="font-semibold">{stream.currentListeners}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Max Listeners</p>
                    <p className="font-semibold">{stream.maxListeners}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Stream URL</p>
                    <p className="font-mono text-xs">http://localhost:{stream.port}/stream</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="config" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Add New Stream
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="stream-name">Stream Name</Label>
                  <Input
                    id="stream-name"
                    value={newStream.name}
                    onChange={(e) => setNewStream({ ...newStream, name: e.target.value })}
                    placeholder="e.g., Mobile Stream"
                  />
                </div>
                <div>
                  <Label htmlFor="stream-port">Port</Label>
                  <Input
                    id="stream-port"
                    type="number"
                    value={newStream.port}
                    onChange={(e) => setNewStream({ ...newStream, port: Number.parseInt(e.target.value) })}
                  />
                </div>
                <div>
                  <Label htmlFor="stream-bitrate">Bitrate (kbps)</Label>
                  <Input
                    id="stream-bitrate"
                    type="number"
                    value={newStream.bitrate}
                    onChange={(e) => setNewStream({ ...newStream, bitrate: Number.parseInt(e.target.value) })}
                  />
                </div>
                <div>
                  <Label htmlFor="stream-listeners">Max Listeners</Label>
                  <Input
                    id="stream-listeners"
                    type="number"
                    value={newStream.maxListeners}
                    onChange={(e) => setNewStream({ ...newStream, maxListeners: Number.parseInt(e.target.value) })}
                  />
                </div>
              </div>
              <Button onClick={addStream} className="w-full">
                Create Stream
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="monitoring" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <Users className="h-8 w-8 text-primary" />
                  <div>
                    <p className="text-2xl font-bold">{streams.reduce((sum, s) => sum + s.currentListeners, 0)}</p>
                    <p className="text-sm text-muted-foreground">Total Listeners</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <Activity className="h-8 w-8 text-green-500" />
                  <div>
                    <p className="text-2xl font-bold">{streams.filter((s) => s.isActive).length}</p>
                    <p className="text-sm text-muted-foreground">Active Streams</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <Radio className="h-8 w-8 text-blue-500" />
                  <div>
                    <p className="text-2xl font-bold">{streams.length}</p>
                    <p className="text-sm text-muted-foreground">Total Streams</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
