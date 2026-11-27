<!DOCTYPE html>
<html data-tp-ui="20261127">

<head>
    <link rel="stylesheet" href="/theme/{{$theme}}/assets/ui.428ee5016ef8.css?v=20261127-portal1">
    <link rel="stylesheet" href="/theme/{{$theme}}/assets/app.914c55747fd4.css?v=20261127-portal1">
    @if (file_exists(public_path("/theme/{$theme}/assets/custom.0b0c6234bad6.css")))
        <link rel="stylesheet" href="/theme/{{$theme}}/assets/custom.0b0c6234bad6.css?v=20261127-portal1">
    @endif
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,minimum-scale=1,user-scalable=no">
    @php ($colors = [
        'darkblue' => '#3b5998',
        'black' => '#343a40',
        'default' => '#0665d0',
        'green' => '#319795'
    ])
    <meta name="theme-color" content="{{$colors[$theme_config['theme_color']]}}">

    <title>{{$title}}</title>
    <!-- <link rel="stylesheet" href="https://fonts.googleapis.com/css?family=Nunito+Sans:300,400,400i,600,700"> -->
    <script>window.routerBase = "/";</script>
    <script>
        window.settings = {
            title: '{{$title}}',
            assets_path: '/theme/{{$theme}}/assets',
            theme: {
                sidebar: '{{$theme_config['theme_sidebar']}}',
                header: '{{$theme_config['theme_header']}}',
                color: '{{$theme_config['theme_color']}}',
            },
            version: '20261127-portal1',
            background_url: '{{$theme_config['background_url']}}',
            description: '{{$description}}',
            i18n: [
                'zh-CN',
                'en-US',
                'ja-JP',
                'vi-VN',
                'ko-KR',
                'zh-TW',
                'fa-IR'
            ],
            logo: '{{$logo}}'
        }
    </script>
    <script src="/theme/{{$theme}}/assets/i18n/zh-CN.js?v=20261127-portal1"></script>
    <script src="/theme/{{$theme}}/assets/i18n/zh-TW.js?v=20261127-portal1"></script>
    <script src="/theme/{{$theme}}/assets/i18n/en-US.js?v=20261127-portal1"></script>
    <script src="/theme/{{$theme}}/assets/i18n/ja-JP.js?v=20261127-portal1"></script>
    <script src="/theme/{{$theme}}/assets/i18n/vi-VN.js?v=20261127-portal1"></script>
    <script src="/theme/{{$theme}}/assets/i18n/ko-KR.js?v=20261127-portal1"></script>
    <script src="/theme/{{$theme}}/assets/i18n/fa-IR.js?v=20261127-portal1"></script>
    <link rel="stylesheet" href="/theme/{{$theme}}/assets/site.fed7dad97e4b.css?v=20261127-portal1">
</head>

<body>
<div id="root"></div>
{!! $theme_config['custom_html'] !!}
<script src="/theme/{{$theme}}/assets/vendor.06a79db9c559.js?v=20261127-portal1"></script>
<script src="/theme/{{$theme}}/assets/ui.51032d5f993a.js?v=20261127-portal1"></script>
<script src="/theme/{{$theme}}/assets/app.683b2a66ca9d.js?v=20261127-portal1"></script>
@if (file_exists(public_path("/theme/{$theme}/assets/custom.d2306b9c85cb.js")))
    <script src="/theme/{{$theme}}/assets/custom.d2306b9c85cb.js?v=20261127-portal1"></script>
@endif
<script src="/theme/{{$theme}}/assets/site.0db9e598facf.js?v=20261127-portal1"></script>
</body>

</html>
