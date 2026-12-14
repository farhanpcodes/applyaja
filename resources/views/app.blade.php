<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        <link rel="icon" href="/favicon.svg" type="image/svg+xml">
        <link rel="icon" href="/favicon.ico" sizes="any">

        @fonts

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        <x-inertia::head>
            <title>{{ config('app.name', 'ApplyAja!') }}</title>
        </x-inertia::head>
    </head>
    <body class="bg-[#F8FAFC] font-sans text-[#0C1A2E] antialiased selection:bg-[#0284C7]/15 selection:text-[#0C1A2E]">
        <x-inertia::app />
    </body>
</html>
