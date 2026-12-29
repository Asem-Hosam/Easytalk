<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Symfony\Component\HttpFoundation\StreamedResponse;

class LocalAiGatewayController extends Controller
{
    public function ollamaChat(Request $request)
    {
        $ollamaBase = rtrim(env('OLLAMA_URL', 'http://127.0.0.1:11434'), '/');
        $payload = $request->all();
        $isStream = (bool) ($payload['stream'] ?? true);

        if (! $isStream) {
            try {
                $resp = Http::timeout(90)->post("{$ollamaBase}/api/chat", $payload);
                return response($resp->body(), $resp->status())
                    ->header('Content-Type', 'application/json');
            } catch (\Throwable $e) {
                return response()->json([
                    'error' => 'Could not connect to local Ollama at ' . $ollamaBase . ': ' . $e->getMessage(),
                ], 502);
            }
        }

        return new StreamedResponse(function () use ($ollamaBase, $payload) {
            if (function_exists('apache_setenv')) {
                @apache_setenv('no-gzip', '1');
            }
            @ini_set('zlib.output_compression', '0');
            @ini_set('implicit_flush', '1');
            while (ob_get_level() > 0) {
                @ob_end_flush();
            }

            $ch = curl_init("{$ollamaBase}/api/chat");
            curl_setopt_array($ch, [
                CURLOPT_POST => true,
                CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
                CURLOPT_POSTFIELDS => json_encode($payload),
                CURLOPT_RETURNTRANSFER => false,
                CURLOPT_CONNECTTIMEOUT => 10,
                CURLOPT_TIMEOUT => 120,
                CURLOPT_WRITEFUNCTION => function ($ch, $chunk) {
                    echo $chunk;
                    if (function_exists('ob_flush')) {
                        @ob_flush();
                    }
                    flush();
                    return strlen($chunk);
                },
            ]);

            $ok = curl_exec($ch);
            if ($ok === false) {
                $err = curl_error($ch);
                echo json_encode(['error' => "Ollama unreachable ({$err})"]) . "\n";
                flush();
            }
            curl_close($ch);
        }, 200, [
            'Content-Type' => 'application/x-ndjson',
            'Cache-Control' => 'no-cache, no-transform',
            'X-Accel-Buffering' => 'no',
        ]);
    }

    public function ollamaTags()
    {
        $ollamaBase = rtrim(env('OLLAMA_URL', 'http://127.0.0.1:11434'), '/');
        try {
            $resp = Http::timeout(5)->get("{$ollamaBase}/api/tags");
            return response($resp->body(), $resp->status())
                ->header('Content-Type', 'application/json');
        } catch (\Throwable $e) {
            return response()->json(['ok' => false, 'error' => $e->getMessage()], 502);
        }
    }

    public function voiceHealth()
    {
        $voiceBase = rtrim(env('VOICE_SERVER_URL', 'http://127.0.0.1:8010'), '/');
        try {
            $resp = Http::timeout(3)->get("{$voiceBase}/health");
            return response($resp->body(), $resp->status())
                ->header('Content-Type', 'application/json');
        } catch (\Throwable $e) {
            return response()->json(['ok' => false], 503);
        }
    }

    public function voiceTts(Request $request)
    {
        $voiceBase = rtrim(env('VOICE_SERVER_URL', 'http://127.0.0.1:8010'), '/');
        try {
            $resp = Http::timeout(45)->post("{$voiceBase}/tts", $request->all());
            return response($resp->body(), $resp->status())
                ->header('Content-Type', $resp->header('Content-Type') ?: 'audio/wav');
        } catch (\Throwable $e) {
            return response()->json(['detail' => 'Voice server unreachable'], 503);
        }
    }

    public function voiceStt(Request $request)
    {
        $voiceBase = rtrim(env('VOICE_SERVER_URL', 'http://127.0.0.1:8010'), '/');
        if (! $request->hasFile('audio')) {
            return response()->json(['detail' => 'Missing audio file'], 400);
        }

        $file = $request->file('audio');
        try {
            $req = Http::timeout(45)->attach(
                'audio',
                file_get_contents($file->getRealPath()),
                $file->getClientOriginalName() ?: 'recording.webm'
            );
            $resp = $req->post("{$voiceBase}/stt", [
                'language' => $request->input('language', 'en-US'),
            ]);
            return response($resp->body(), $resp->status())
                ->header('Content-Type', 'application/json');
        } catch (\Throwable $e) {
            return response()->json(['detail' => 'Voice server unreachable'], 503);
        }
    }
}
