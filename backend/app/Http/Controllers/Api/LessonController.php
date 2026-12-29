<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Lesson;
use Illuminate\Http\Request;

class LessonController extends Controller
{
    public function index()
    {
        return response()->json([
            'status' => 'success',
            'data' => Lesson::query()->get(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'language_code' => ['required', 'string', 'max:10'],
            'content' => ['nullable', 'string'],
        ]);

        $lesson = Lesson::create($validated);

        return response()->json([
            'status' => 'success',
            'data' => $lesson,
        ], 201);
    }

    public function show(Lesson $lesson)
    {
        return response()->json([
            'status' => 'success',
            'data' => $lesson,
        ]);
    }

    public function update(Request $request, Lesson $lesson)
    {
        $validated = $request->validate([
            'title' => ['sometimes', 'string', 'max:255'],
            'language_code' => ['sometimes', 'string', 'max:10'],
            'content' => ['nullable', 'string'],
        ]);

        $lesson->update($validated);

        return response()->json([
            'status' => 'success',
            'data' => $lesson,
        ]);
    }

    public function destroy(Lesson $lesson)
    {
        $lesson->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Lesson deleted',
        ]);
    }
}