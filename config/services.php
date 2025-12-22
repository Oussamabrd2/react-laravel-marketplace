<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | Ce fichier contient les identifiants des services tiers
    | (Mailgun, Postmark, AWS, IA de modération, etc.).
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    // Configuration de l'API de modération IA (Gemini, OpenAI, etc.)
    'moderation_ia' => [
        'url'    => env('MODERATION_IA_URL'),
        'cle'    => env('MODERATION_IA_CLE'),
        'modele' => env('MODERATION_IA_MODELE', 'gpt-4o-mini'),
    ],

];
