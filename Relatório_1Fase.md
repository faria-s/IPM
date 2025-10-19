# Link do Protótipo em Figma

https://www.figma.com/design/WrKSm8sHnELpJ3T9msVBSM/IPM---Projeto?node-id=0-1&t=KGXJtTIp0fTVgRdV-1


# Guidelines de Usabilidade

A usabilidade do programa recai sobre uma navbar, que permite navegar entre três páginas (estatísticas, anormalias e comparações) e uma sidebar, diferente em cada página, que permite aplicar filtros, explorar com maior pormenor algumas estatísticas e mudar a cidade em análise.

Em termos de design foram utilizados containers de fundo branco para apresentação de gráficos e tabelas, e de fundo cinzento de realce a dados mais relevantes e simples. Estes containers apresentam no canto superior um icon de info, que quando selecionado dá informações úteis ao utilizador sobre o mesmo. Alguns gráficos quando _"hoovered"_ fornecem informações/números precisos da estatística selecionada.

A página inicial deste protótipo permite ao utilizador escolher que cidade pretende analisar, fornecendo algumas propostas de cidade mais visualizadas. Caso este não escolha nenhuma, a aplicação não permite que o mesmo siga para a página seguinte, apresentando uma mensagem de erro.
De seguida apresenta uma dashboard de estatísticas que fazem uma análise temporal e por zonas do número de reservas e estabelecimentos, preços e por tipo de propriedade. 
Navegando para a tab de anomalias, é possível visualizar alguns dados e estatísticas gerais, sendo possível através da sidebar, ver estatísticas precisas sobre os licenciamentos dos estabelecimentos e do alojamento local.
Por fim, a página de comparações permite comparar dados trimestrais entre duas cidades.


# Resposta às Necessidades dos Perfis

As decisões de design e usabilidade foram tidas em conta com os perfis fornecidos, visando responder a todas as necessidades propostas de forma intuitiva e simples.

As necessidades do Perfil 1 são asseguradas nas diversas estatísticas apresentadas na tab "Estatísticas", com o auxiílio dos filtros presentes na sidebar. Todas as páginas, com exceção da página inicial, contêm um botão de exportação de dados no canto inferior esquerdo, com destque a laranja, que quando selecionado aciona um overlay no centro da tela, com as opções de exportação em CSV ou JSON. Quando uma destas é selecionada o programa responde com uma mensagem de sucesso.

As necessidades do Perfil 2 são respondidas na tab de "Anomalias", onde através de filtros precisos é possível observar quais os estabelecimentos não licenciados, quais as propriedades com mais de 300 dias de ocupação, entres outros. Como complemento à analise, a aplicação possibilita a visualização das propriedades num mapa que, conforme manipulado pelos filtros, detacam estabelecimentos anómalos a vermelho.

As necessidades do Perfil 3 são tidas em conta através dos gráficos simples e intuitivos presentes na tab "Estatíticas", incluindo diversos dados comparativos entre zonas e tipos de propriedade, e entre cidades na tab de "Comparações". Também na tab de "Anomalias"" é possível visualizar no mapa e as áreas com maior Alojamento local, entre outros dados úteis.




