import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { stream, streamText, streamSSE } from "hono/streaming";
import { v4 as uuidv4 } from "uuid";

let videos = [];

const app = new Hono();

app.get("/", (c) => {
  return c.html("<h1> Welcome to hono crash course </h1>");
});

app.post("/video", async (c) => {
  const { videoName, channelName, duration } = await c.req.json();

  const newVideo = {
    id: uuidv4(),
    videoName,
    channelName,
    duration,
  };

  videos.push(newVideo);
  return c.json(newVideo);
});

// Read all (using stream)
app.get("/videos", (c) => {
  return streamText(c, async (stream) => {
    for (const video of videos) {
      await stream.writeln(JSON.stringify(video) + "\n");
      await stream.sleep(1000);
    }
  });
});

// Read by id
app.get("/video/:id", (c) => {
  const id = c.req.param("id");
  const video = videos.find((video) => video.id === id);
  if (video) {
    return c.json(video);
  }
  return c.text("Video not found", 404);
});

// update
app.put("/video/:id", async (c) => {
  const id = c.req.param("id");
  const index = videos.findIndex((video) => video.id === id);
  if (index !== -1) {
    const { videoName, channelName, duration } = await c.req.json();
    videos[index] = {
      ...videos[index],
      videoName,
      channelName,
      duration,
    };
    return c.json(videos[index]);
  }
  return c.text("Video not found", 404);
});

// delete
app.delete("/video/:id", (c) => {
  const id = c.req.param("id");
  const index = videos.findIndex((video) => video.id === id);
  if (index !== -1) {
    videos.splice(index, 1);
    return c.text("Video deleted", 200);
  }
  return c.text("Video not found", 404);
});

// delete all
app.delete("/videos", (c) => {
  videos = [];
  return c.text("All videos deleted", 200);
});

serve(
  {
    fetch: app.fetch,
    port: 3000,
  },
  (info) => {
    console.log(`Server is running on http://localhost:${info.port}`);
  }
);
