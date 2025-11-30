FROM php:8.1-apache

# Copy backend files
WORKDIR /var/www/html
COPY . /var/www/html/

# Enable Apache rewrite module
RUN a2enmod rewrite || true

# Set permissions for SQLite DB directory (if present)
RUN mkdir -p /var/www/html/db && chown -R www-data:www-data /var/www/html

EXPOSE 80

CMD ["/usr/sbin/apache2ctl", "-D", "FOREGROUND"]
