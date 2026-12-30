<?php
$title = 'Заявка & история';
$template = file_get_contents(__DIR__ . '/index.html');
echo str_replace('Содержимое заявки', htmlspecialchars($title, ENT_QUOTES, 'UTF-8'), $template);
