# Redis geospatial

Conhecendo as funcionalidades de geospatial do Redis.

![Exemplo de mapa com motoristas próximos](./prints/screenshot.png)

Para rodar o projeto:

```bash
npm install
node main.js
```

Acesse em http://localhost:3001

# Recursos
- [Documentação oficial do Redis sobre geospatial](https://redis.io/docs/data-types/geo/)
- [Comandos de geospatial do Redis](https://redis.io/docs/data-types/geo/#geo-commands)

# Sobre o projeto
Projeto simples para demonstrar o uso de geospatial no Redis, onde simulamos motoristas e buscamos os mais próximos de uma localização informada.
Os motoristas são gerados aleatoriamente em uma área próxima a uma localização fixa (latitude: -25.11477, longitude: -48.318001) e armazenados no Redis usando o comando GEOADD.
Ao fazer uma requisição para a API com uma localização (latitude e longitude) e um raio, o sistema utiliza o comando GEOSEARCH para encontrar os motoristas mais próximos dentro do raio especificado.

# Tecnologias utilizadas
- Node.js
- Express
- Redis
- Leaflet (para exibir o mapa no frontend)
- Openstreetmap
