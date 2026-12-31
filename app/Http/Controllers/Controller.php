<?php

namespace App\Http\Controllers;

use App\Support\ResolvesJsonResources;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;

abstract class Controller
{
    use AuthorizesRequests, ResolvesJsonResources;
}
