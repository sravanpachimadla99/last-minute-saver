# Use the official Nginx image as a base
FROM nginx:alpine

# Copy all the static files to the Nginx html directory
COPY . /usr/share/nginx/html

# Expose port 8080 (Cloud Run requires applications to listen on the port specified by the PORT environment variable, which defaults to 8080)
# Nginx by default listens on 80. We need to update its config to listen on Cloud Run's port.
RUN sed -i 's/listen  *80;/listen 8080;/g' /etc/nginx/conf.d/default.conf

# Expose the required port
EXPOSE 8080

# Start Nginx
CMD ["nginx", "-g", "daemon off;"]
