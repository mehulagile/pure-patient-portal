###################################
#  Install Node Image             #
###################################
FROM reg-harbor.agiletechnologies.in/agile_node20.2.0/agile_node20.2.0:latest
#RUN apk --no-cache add curl

###################################
#  Create Directory               #
###################################
RUN mkdir -p /usr/src/app/

###################################
#  Give Permission To Directory   #
###################################
RUN chmod 777 -R /usr/src/app/

###################################
#  Make Working Directory         #
###################################
WORKDIR /usr/src/app

###################################
#Copy Package File To Working Dir.#
###################################
COPY package*.json /usr/src/app/

###################################
#     NPM Package Install         #
###################################
RUN npm install

####################################
#Copy Source Code Into Working Dir.#
####################################
COPY . /usr/src/app

RUN npm run build

RUN npm install -g serve


##RUN export NODE_ENV=staging

####################################
#    Expose 5173 Port              #
####################################
EXPOSE 5173

####################################
#    Start Backend Server          #
####################################
#CMD ["npm", "start"]
#CMD ["npm", "run", "dev"]
CMD ["npm", "run", "dev", "--", "--host"]
