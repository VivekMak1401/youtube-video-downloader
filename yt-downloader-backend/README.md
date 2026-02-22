# Youtube Video Downloader API

## Description
This tool is used to download youtube video in high quality without any ads and not have any limitation.

## Features 
Can download videos with any format/files.
Can download with captions.


# Installation

## Check you have node and npm both installed 
- node --version
- npm --version 

if not installed from official website.

## create a directory 
yt-downloader-API
go to dir.

## Initialized NPM Project
- npm init -y
-y = auto confirms installation.

## install nodemon
For  auto-run software if file changes detected.
- npm install nodemon

In the package.json file add start and dev in script for using nodemon + file name.

- scripts{
    "start":"node app.js",
    "dev":"nodemon app.js"}

## create server file
Run the server
- npx nodemon server.js/app.js

## Installing yt-dlp via Chocolatey.
Use command prompt in Admin mode.
For this we have to use python so we are going with chocolatey

- choco install yt-dlp -y

verify: yt-dlp --version

### m3u8 
It's playlist file format used for HTTP Live Streaming(HLS).
Which is contains links to MPEG Transport Stream Video Segments.
Common in Live Stream and adaptive videos(240p, 480p, 1080p) versions.

## FFmpeg
This is used to merge/convert all files chunks of m3u8 file format (.ts).
It'll merge all chunks into single .mp4 or .mkv file.
Convert audio/video formats if needed.

- choco install ffmpeg -y

verify: ffmpeg -version

### .m3u8 --> Playlist file format for video chunks (Http Live Streams).
### ffmpeg --> Tool to combine/convert those single chunks into one.
### yt-dlp --> Wrapper to manage downloads + formats.

### Check in CMD is it working?
- yt-dlp youtube link












