<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;
use Symfony\Component\DomCrawler\Crawler;
use App\Models\Article;
use Illuminate\Support\Str;


class ScrapeBeyondChatsBlogs extends Command
{
    protected $signature = 'scrape:beyond-chats-blogs';
    protected $description = 'Scrape oldest blog articles from BeyondChats';

    public function handle()
    {
       $this->info('Starting BeyondChats blog scraping...');

    $response = Http::get('https://beyondchats.com/blogs/');
    $baseUrl = 'https://beyondchats.com';
    $crawler = new Crawler($response->body(), $baseUrl);


    // NOTE: We fetch last 5 article links (oldest assumption)
   $crawler->filter('a')->slice(-5)->each(function ($node) use ($baseUrl) {

        $title = trim($node->text());
        $url = $node->attr('href');

      if ($url && str_starts_with($url, '/')) {
      $url = $baseUrl . $url;
      }


        if (!$title || !str_contains($url, 'beyondchats.com')) {
            return;
        }

        $articleHtml = Http::get($url)->body();
        $articleCrawler = new Crawler($articleHtml);

        $content = $articleCrawler->filter('article')->count()
            ? $articleCrawler->filter('article')->text()
            : 'Content not found';

        Article::firstOrCreate(
            ['slug' => Str::slug($title)],
            [
                'title' => $title,
                'content' => $content,
                'type' => 'original',
                'source_url' => $url
            ]
        );
    });

    $this->info('BeyondChats articles scraped successfully.'); 
    }
}
